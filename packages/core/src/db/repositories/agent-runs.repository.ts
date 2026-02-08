import { getAgentRunsDb } from "../database.js";
import type { AgentRun } from "../../types/agent.js";
import { v4 as uuidv4 } from "uuid";

const RUNS_PATH = "/runs";

export async function getAllRuns(): Promise<AgentRun[]> {
  const db = getAgentRunsDb();
  try {
    const data = await db.getData(RUNS_PATH);
    const runs = Object.values(data) as AgentRun[];
    return runs.sort(
      (a, b) =>
        new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
    );
  } catch {
    return [];
  }
}

export async function getRun(id: string): Promise<AgentRun | null> {
  const db = getAgentRunsDb();
  try {
    return await db.getData(`${RUNS_PATH}/${id}`);
  } catch {
    return null;
  }
}

export async function createRun(
  agent: AgentRun["agent"],
  trigger: AgentRun["trigger"]
): Promise<AgentRun> {
  const db = getAgentRunsDb();
  const run: AgentRun = {
    id: uuidv4(),
    agent,
    status: "running",
    trigger,
    startedAt: new Date().toISOString(),
    completedAt: null,
    issuesProcessed: 0,
    errors: [],
  };
  await db.push(`${RUNS_PATH}/${run.id}`, run, true);
  return run;
}

export async function completeRun(
  id: string,
  issuesProcessed: number,
  errors: AgentRun["errors"] = []
): Promise<void> {
  const db = getAgentRunsDb();
  await db.push(`${RUNS_PATH}/${id}/status`, errors.length > 0 ? "failed" : "completed");
  await db.push(`${RUNS_PATH}/${id}/completedAt`, new Date().toISOString());
  await db.push(`${RUNS_PATH}/${id}/issuesProcessed`, issuesProcessed);
  await db.push(`${RUNS_PATH}/${id}/errors`, errors);
}

export async function failRun(id: string, error: string): Promise<void> {
  const db = getAgentRunsDb();
  await db.push(`${RUNS_PATH}/${id}/status`, "failed");
  await db.push(`${RUNS_PATH}/${id}/completedAt`, new Date().toISOString());
  await db.push(`${RUNS_PATH}/${id}/errors`, [{ message: error }]);
}

export async function getRecentRuns(limit: number = 10): Promise<AgentRun[]> {
  const runs = await getAllRuns();
  return runs.slice(0, limit);
}
