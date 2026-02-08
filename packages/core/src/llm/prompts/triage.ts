import type { Role } from "../../types/roles.js";
import { ROLE_PROMPTS } from "./roles.js";

export function getTriageSystemPrompt(role: Role): string {
  return `You are an AI assistant that triages Jira issues. ${ROLE_PROMPTS[role]}

You will be given a Jira issue and must analyze it to produce a structured triage result.`;
}

export function getCategorizationPrompt(
  summary: string,
  description: string,
  issueType: string,
  priority: string,
  labels: string[]
): string {
  return `Analyze the following Jira issue and provide a structured triage:

**Issue Type:** ${issueType}
**Priority:** ${priority}
**Labels:** ${labels.join(", ") || "None"}
**Summary:** ${summary}
**Description:** ${description || "No description provided"}

Respond with a JSON object containing:
- "category": one of "bug", "feature-request", "improvement", "question", "task"
- "subcategory": a more specific classification (e.g., "ui-bug", "api-feature", "security-improvement")
- "aiSummary": a concise 2-3 sentence summary of the issue
- "severity": one of "critical", "high", "medium", "low"
- "estimatedEffort": one of "xs" (< 1h), "s" (1-4h), "m" (1-2d), "l" (3-5d), "xl" (> 1 week)
- "tags": array of relevant tags (3-5 tags)
- "proposedSolution": a detailed solution proposal (3-5 sentences)

Respond ONLY with valid JSON.`;
}

export function getSimilarIssuesPrompt(
  currentIssue: { key: string; summary: string; description: string },
  existingIssues: { key: string; summary: string; aiSummary?: string }[]
): string {
  if (existingIssues.length === 0) {
    return "";
  }

  const issueList = existingIssues
    .map(
      (i) =>
        `- ${i.key}: ${i.summary}${i.aiSummary ? ` (AI Summary: ${i.aiSummary})` : ""}`
    )
    .join("\n");

  return `Given the current issue:
**${currentIssue.key}:** ${currentIssue.summary}
**Description:** ${currentIssue.description || "No description"}

Compare it against these existing issues and identify similar ones:
${issueList}

Respond with a JSON array of similar issues (only include those with similarity > 0.3):
[{ "key": "PROJ-1", "summary": "...", "similarity": 0.85 }]

If no similar issues are found, respond with an empty array: []
Respond ONLY with valid JSON.`;
}

export function getSolutionPrompt(
  summary: string,
  description: string,
  category: string,
  severity: string,
  similarIssues: { key: string; summary: string }[]
): string {
  const similarContext =
    similarIssues.length > 0
      ? `\n\nSimilar issues found:\n${similarIssues.map((i) => `- ${i.key}: ${i.summary}`).join("\n")}`
      : "";

  return `Propose a solution for the following issue:

**Summary:** ${summary}
**Description:** ${description || "No description provided"}
**Category:** ${category}
**Severity:** ${severity}
${similarContext}

Provide a detailed, actionable solution proposal in 3-5 sentences. If there are similar issues, consider them in your recommendation.
Respond with plain text only (no JSON).`;
}
