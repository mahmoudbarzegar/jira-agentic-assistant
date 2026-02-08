import type { BaseChatModel } from "@langchain/core/language_models/chat_models";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import type { ReportStateType, ReportData } from "./state.js";
import type { AppConfig } from "../../types/config.js";
import { getIssuesInDateRange, getTriagedIssues } from "../../db/repositories/issues.repository.js";
import { fetchResolvedIssues } from "../../jira/reader.js";
import { getReportSystemPrompt, getReportGenerationPrompt } from "../../llm/prompts/report.js";
import { writeReport } from "../../reports/generator.js";
import { saveReportMeta } from "../../db/repositories/reports.repository.js";

export function createReportNodes(model: BaseChatModel, config: AppConfig) {
  async function collectData(
    state: ReportStateType
  ): Promise<Partial<ReportStateType>> {
    try {
      const { start, end } = state.dateRange;

      const incomingIssues = await getIssuesInDateRange(start, end);
      const triagedIssues = await getTriagedIssues();

      let resolvedCount = 0;
      try {
        const resolved = await fetchResolvedIssues(config.jira, start, end);
        resolvedCount = resolved.length;
      } catch {
        // If we can't fetch resolved issues from Jira, use local data
        resolvedCount = incomingIssues.filter(
          (i) => i.status.toLowerCase() === "done"
        ).length;
      }

      const byCategory: Record<string, number> = {};
      const bySeverity: Record<string, number> = {};
      const byEffort: Record<string, number> = {};
      const topIssues: ReportData["topIssues"] = [];
      const unresolvedCritical: ReportData["unresolvedCritical"] = [];

      for (const issue of triagedIssues) {
        if (!issue.triage) continue;

        const created = new Date(issue.created);
        if (created < new Date(start) || created > new Date(end)) continue;

        byCategory[issue.triage.category] =
          (byCategory[issue.triage.category] || 0) + 1;
        bySeverity[issue.triage.severity] =
          (bySeverity[issue.triage.severity] || 0) + 1;
        byEffort[issue.triage.estimatedEffort] =
          (byEffort[issue.triage.estimatedEffort] || 0) + 1;

        if (
          issue.triage.severity === "critical" ||
          issue.triage.severity === "high"
        ) {
          topIssues.push({
            key: issue.key,
            summary: issue.summary,
            severity: issue.triage.severity,
            category: issue.triage.category,
          });
        }

        if (
          issue.triage.severity === "critical" &&
          issue.status.toLowerCase() !== "done"
        ) {
          unresolvedCritical.push({
            key: issue.key,
            summary: issue.summary,
          });
        }
      }

      const reportData: ReportData = {
        dateRange: state.dateRange,
        totalIncoming: incomingIssues.length,
        totalResolved: resolvedCount,
        byCategory,
        bySeverity,
        byEffort,
        topIssues: topIssues.slice(0, 10),
        unresolvedCritical,
      };

      return { reportData };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to collect data";
      return { errors: [{ message }] };
    }
  }

  async function analyzeData(
    state: ReportStateType
  ): Promise<Partial<ReportStateType>> {
    if (!state.reportData) {
      return { analysis: "No data available for analysis." };
    }

    const systemPrompt = getReportSystemPrompt(config.role);
    const userPrompt = getReportGenerationPrompt(state.reportData);

    try {
      const response = await model.invoke([
        new SystemMessage(systemPrompt),
        new HumanMessage(userPrompt),
      ]);

      const content =
        typeof response.content === "string"
          ? response.content
          : JSON.stringify(response.content);

      return { markdownContent: content };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Analysis failed";
      return { errors: [{ message }] };
    }
  }

  async function generateReport(
    state: ReportStateType
  ): Promise<Partial<ReportStateType>> {
    if (!state.markdownContent || !state.reportData) {
      return {};
    }

    const { start, end } = state.dateRange;
    const weekNum = getWeekNumber(new Date(end));
    const year = new Date(end).getFullYear();
    const title = `${year}-W${String(weekNum).padStart(2, "0")} Weekly Report`;

    const filePath = await writeReport(
      title,
      state.markdownContent,
      state.reportData.dateRange
    );

    const meta = await saveReportMeta({
      title,
      filePath,
      dateRange: state.dateRange,
      stats: {
        totalIncoming: state.reportData.totalIncoming,
        totalResolved: state.reportData.totalResolved,
        byCategory: state.reportData.byCategory,
      },
      generatedAt: new Date().toISOString(),
    });

    return { reportId: meta.id };
  }

  return { collectData, analyzeData, generateReport };
}

function getWeekNumber(date: Date): number {
  const d = new Date(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  );
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}
