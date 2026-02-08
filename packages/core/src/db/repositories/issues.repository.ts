import { getIssuesDb } from "../database.js";
import type { TriagedIssue, TriageResult } from "../../types/jira.js";

const ISSUES_PATH = "/issues";

export async function getAllIssues(): Promise<TriagedIssue[]> {
  const db = getIssuesDb();
  try {
    const data = await db.getData(ISSUES_PATH);
    return Object.values(data) as TriagedIssue[];
  } catch {
    return [];
  }
}

export async function getIssue(key: string): Promise<TriagedIssue | null> {
  const db = getIssuesDb();
  try {
    return await db.getData(`${ISSUES_PATH}/${key}`);
  } catch {
    return null;
  }
}

export async function saveIssue(issue: TriagedIssue): Promise<void> {
  const db = getIssuesDb();
  await db.push(`${ISSUES_PATH}/${issue.key}`, issue, true);
}

export async function updateIssueTriage(
  key: string,
  triage: TriageResult
): Promise<void> {
  const db = getIssuesDb();
  await db.push(`${ISSUES_PATH}/${key}/triage`, triage, true);
}

export async function markCommentPosted(key: string): Promise<void> {
  const db = getIssuesDb();
  await db.push(`${ISSUES_PATH}/${key}/commentPosted`, true);
}

export async function getTriagedIssues(): Promise<TriagedIssue[]> {
  const issues = await getAllIssues();
  return issues.filter((i) => i.triage !== null);
}

export async function getUntriagedIssues(): Promise<TriagedIssue[]> {
  const issues = await getAllIssues();
  return issues.filter((i) => i.triage === null);
}

export async function getIssuesInDateRange(
  start: string,
  end: string
): Promise<TriagedIssue[]> {
  const issues = await getAllIssues();
  const startDate = new Date(start);
  const endDate = new Date(end);
  return issues.filter((i) => {
    const created = new Date(i.created);
    return created >= startDate && created <= endDate;
  });
}
