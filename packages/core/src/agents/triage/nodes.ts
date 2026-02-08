import type { BaseChatModel } from "@langchain/core/language_models/chat_models";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import type { TriageStateType } from "./state.js";
import type { AppConfig } from "../../types/config.js";
import type { TriageResult, SimilarIssue } from "../../types/jira.js";
import { triageOutputSchema, similarIssueSchema } from "../../config/schemas.js";
import { fetchRecentIssues } from "../../jira/reader.js";
import { postTriageComment } from "../../jira/writer.js";
import {
  getTriageSystemPrompt,
  getCategorizationPrompt,
  getSimilarIssuesPrompt,
  getSolutionPrompt,
} from "../../llm/prompts/triage.js";
import {
  saveIssue,
  updateIssueTriage,
  markCommentPosted,
  getTriagedIssues,
  getIssue,
} from "../../db/repositories/issues.repository.js";

export function createTriageNodes(model: BaseChatModel, config: AppConfig) {
  async function fetchIssues(
    state: TriageStateType
  ): Promise<Partial<TriageStateType>> {
    try {
      const issues = await fetchRecentIssues(config.jira, {
        maxResults: 50,
      });

      const newIssues = [];
      for (const issue of issues) {
        const existing = await getIssue(issue.key);
        if (!existing || !existing.triage) {
          await saveIssue(issue);
          newIssues.push(issue);
        }
      }

      return { issues: newIssues, currentIndex: 0 };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to fetch issues";
      return {
        issues: [],
        errors: [{ message }],
        completed: true,
      };
    }
  }

  async function selectNextIssue(
    state: TriageStateType
  ): Promise<Partial<TriageStateType>> {
    if (state.currentIndex >= state.issues.length) {
      return { currentIssue: null, completed: true };
    }
    return {
      currentIssue: state.issues[state.currentIndex],
    };
  }

  async function categorizeAndSummarize(
    state: TriageStateType
  ): Promise<Partial<TriageStateType>> {
    const issue = state.currentIssue!;
    try {
      const systemPrompt = getTriageSystemPrompt(config.role);
      const userPrompt = getCategorizationPrompt(
        issue.summary,
        issue.description,
        issue.issueType,
        issue.priority,
        issue.labels
      );

      const response = await model.invoke([
        new SystemMessage(systemPrompt),
        new HumanMessage(userPrompt),
      ]);

      const content =
        typeof response.content === "string"
          ? response.content
          : JSON.stringify(response.content);

      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("No JSON found in LLM response");
      }

      const parsed = triageOutputSchema.parse(JSON.parse(jsonMatch[0]));

      return {
        currentTriage: {
          category: parsed.category,
          subcategory: parsed.subcategory,
          aiSummary: parsed.aiSummary,
          severity: parsed.severity,
          estimatedEffort: parsed.estimatedEffort,
          tags: parsed.tags,
          proposedSolution: parsed.proposedSolution,
          similarIssues: [],
          triageDate: new Date().toISOString(),
        },
      };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Categorization failed";
      return {
        currentTriage: null,
        errors: [{ message, issueKey: issue.key }],
      };
    }
  }

  async function findSimilarIssues(
    state: TriageStateType
  ): Promise<Partial<TriageStateType>> {
    if (!state.currentTriage || !state.currentIssue) {
      return {};
    }

    try {
      const existingIssues = await getTriagedIssues();
      if (existingIssues.length === 0) {
        return {
          currentTriage: { ...state.currentTriage, similarIssues: [] },
        };
      }

      const systemPrompt = getTriageSystemPrompt(config.role);
      const userPrompt = getSimilarIssuesPrompt(
        state.currentIssue,
        existingIssues.map((i) => ({
          key: i.key,
          summary: i.summary,
          aiSummary: i.triage?.aiSummary,
        }))
      );

      if (!userPrompt) {
        return {
          currentTriage: { ...state.currentTriage, similarIssues: [] },
        };
      }

      const response = await model.invoke([
        new SystemMessage(systemPrompt),
        new HumanMessage(userPrompt),
      ]);

      const content =
        typeof response.content === "string"
          ? response.content
          : JSON.stringify(response.content);

      const jsonMatch = content.match(/\[[\s\S]*\]/);
      let similarIssues: SimilarIssue[] = [];
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        const validated = similarIssueSchema.array().safeParse(parsed);
        if (validated.success) {
          similarIssues = validated.data;
        } else {
          return {
            currentTriage: { ...state.currentTriage, similarIssues: [] },
            errors: [
              {
                message: "Invalid similar issues format from LLM",
                issueKey: state.currentIssue.key,
              },
            ],
          };
        }
      }

      return {
        currentTriage: { ...state.currentTriage, similarIssues },
      };
    } catch {
      return {
        currentTriage: { ...state.currentTriage, similarIssues: [] },
      };
    }
  }

  async function proposeSolution(
    state: TriageStateType
  ): Promise<Partial<TriageStateType>> {
    if (!state.currentTriage || !state.currentIssue) {
      return {};
    }

    try {
      const systemPrompt = getTriageSystemPrompt(config.role);
      const userPrompt = getSolutionPrompt(
        state.currentIssue.summary,
        state.currentIssue.description,
        state.currentTriage.category || "unknown",
        state.currentTriage.severity || "medium",
        state.currentTriage.similarIssues || []
      );

      const response = await model.invoke([
        new SystemMessage(systemPrompt),
        new HumanMessage(userPrompt),
      ]);

      const content =
        typeof response.content === "string"
          ? response.content
          : JSON.stringify(response.content);

      return {
        currentTriage: { ...state.currentTriage, proposedSolution: content },
      };
    } catch {
      return {};
    }
  }

  async function saveResults(
    state: TriageStateType
  ): Promise<Partial<TriageStateType>> {
    const issue = state.currentIssue!;
    const triage = state.currentTriage as TriageResult | null;

    if (triage) {
      await updateIssueTriage(issue.key, triage);

      if (config.writeMode === "write-to-jira") {
        try {
          await postTriageComment(config.jira, issue.key, triage);
          await markCommentPosted(issue.key);
        } catch (error) {
          const message =
            error instanceof Error
              ? error.message
              : "Failed to post comment";
          return {
            currentIndex: state.currentIndex + 1,
            processedCount: state.processedCount + 1,
            errors: [{ message, issueKey: issue.key }],
          };
        }
      }
    }

    return {
      currentIndex: state.currentIndex + 1,
      processedCount: state.processedCount + 1,
    };
  }

  return {
    fetchIssues,
    selectNextIssue,
    categorizeAndSummarize,
    findSimilarIssues,
    proposeSolution,
    saveResults,
  };
}
