import type { Role } from "../../types/roles.js";
import { ROLE_PROMPTS } from "./roles.js";

export function getReportSystemPrompt(role: Role): string {
  return `You are an AI assistant that generates weekly Jira project reports. ${ROLE_PROMPTS[role]}

Generate insightful, actionable reports.`;
}

export function getReportGenerationPrompt(data: {
  dateRange: { start: string; end: string };
  totalIncoming: number;
  totalResolved: number;
  byCategory: Record<string, number>;
  bySeverity: Record<string, number>;
  byEffort: Record<string, number>;
  topIssues: { key: string; summary: string; severity: string; category: string }[];
  unresolvedCritical: { key: string; summary: string }[];
}): string {
  return `Generate a weekly project report based on the following data:

**Date Range:** ${data.dateRange.start} to ${data.dateRange.end}

**Overview:**
- Total incoming issues: ${data.totalIncoming}
- Total resolved issues: ${data.totalResolved}

**By Category:**
${Object.entries(data.byCategory)
  .map(([k, v]) => `- ${k}: ${v}`)
  .join("\n")}

**By Severity:**
${Object.entries(data.bySeverity)
  .map(([k, v]) => `- ${k}: ${v}`)
  .join("\n")}

**By Estimated Effort:**
${Object.entries(data.byEffort)
  .map(([k, v]) => `- ${k}: ${v}`)
  .join("\n")}

**Notable Issues:**
${data.topIssues.map((i) => `- ${i.key}: ${i.summary} [${i.severity}/${i.category}]`).join("\n")}

**Unresolved Critical Issues:**
${data.unresolvedCritical.length > 0 ? data.unresolvedCritical.map((i) => `- ${i.key}: ${i.summary}`).join("\n") : "None"}

Generate a comprehensive markdown report with the following sections:
1. Executive Summary (2-3 sentences)
2. Key Metrics (formatted as a table)
3. Category Breakdown
4. Severity Analysis
5. Critical Items Requiring Attention
6. Trends and Observations
7. Recommendations

Use markdown formatting. Be specific and data-driven in your analysis.`;
}
