import { createJiraClient } from "./client.js";
import type { JiraConfig } from "../types/config.js";
import type { TriagedIssue } from "../types/jira.js";

export interface FetchIssuesOptions {
  maxResults?: number;
  updatedAfter?: string;
}

export async function fetchRecentIssues(
  config: JiraConfig,
  options: FetchIssuesOptions = {}
): Promise<TriagedIssue[]> {
  const client = createJiraClient(config);
  const { maxResults = 50, updatedAfter } = options;

  let jql = config.jqlFilter || `project = ${config.projectKey}`;
  if (updatedAfter) {
    jql += ` AND updated >= "${updatedAfter}"`;
  }
  jql += " ORDER BY created DESC";

  const response = await client.issueSearch.searchForIssuesUsingJqlEnhancedSearch({
    jql,
    maxResults,
    fields: [
      "summary",
      "description",
      "status",
      "issuetype",
      "priority",
      "assignee",
      "reporter",
      "created",
      "labels",
    ],
  });

  return (response.issues || []).map((issue) => ({
    key: issue.key,
    summary: issue.fields.summary || "",
    description:
      typeof issue.fields.description === "string"
        ? issue.fields.description
        : extractTextFromAdf(issue.fields.description),
    status: issue.fields.status?.name || "Unknown",
    issueType: issue.fields.issuetype?.name || "Unknown",
    priority: issue.fields.priority?.name || "Medium",
    assignee: issue.fields.assignee?.displayName || null,
    reporter: issue.fields.reporter?.displayName || "Unknown",
    created: issue.fields.created || new Date().toISOString(),
    labels: issue.fields.labels || [],
    triage: null,
    commentPosted: false,
  }));
}

export async function fetchResolvedIssues(
  config: JiraConfig,
  startDate: string,
  endDate: string
): Promise<TriagedIssue[]> {
  const client = createJiraClient(config);

  const jql = `project = ${config.projectKey} AND status changed to Done DURING ("${startDate}", "${endDate}") ORDER BY updated DESC`;

  const response = await client.issueSearch.searchForIssuesUsingJql({
    jql,
    maxResults: 100,
    fields: [
      "summary",
      "description",
      "status",
      "issuetype",
      "priority",
      "assignee",
      "reporter",
      "created",
      "labels",
    ],
  });

  return (response.issues || []).map((issue) => ({
    key: issue.key,
    summary: issue.fields.summary || "",
    description:
      typeof issue.fields.description === "string"
        ? issue.fields.description
        : extractTextFromAdf(issue.fields.description),
    status: issue.fields.status?.name || "Unknown",
    issueType: issue.fields.issuetype?.name || "Unknown",
    priority: issue.fields.priority?.name || "Medium",
    assignee: issue.fields.assignee?.displayName || null,
    reporter: issue.fields.reporter?.displayName || "Unknown",
    created: issue.fields.created || new Date().toISOString(),
    labels: issue.fields.labels || [],
    triage: null,
    commentPosted: false,
  }));
}

function extractTextFromAdf(adf: unknown): string {
  if (!adf || typeof adf !== "object") return "";
  const doc = adf as { content?: unknown[] };
  if (!doc.content) return "";

  const texts: string[] = [];
  function walk(nodes: unknown[]) {
    for (const node of nodes) {
      if (!node || typeof node !== "object") continue;
      const n = node as { type?: string; text?: string; content?: unknown[] };
      if (n.type === "text" && n.text) {
        texts.push(n.text);
      }
      if (n.content) {
        walk(n.content);
      }
    }
  }
  walk(doc.content);
  return texts.join(" ");
}
