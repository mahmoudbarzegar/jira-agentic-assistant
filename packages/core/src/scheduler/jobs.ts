import { createTriageGraph } from "../agents/triage/graph.js";
import { createReportGraph } from "../agents/report/graph.js";
import { getConfig } from "../db/repositories/config.repository.js";
import {
  createRun,
  completeRun,
  failRun,
} from "../db/repositories/agent-runs.repository.js";
import type { AgentRun } from "../types/agent.js";

export async function runTriageAgent(
  trigger: AgentRun["trigger"] = "manual"
): Promise<AgentRun> {
  const config = await getConfig();
  const run = await createRun("triage", trigger);

  try {
    const graph = createTriageGraph(config);
    const result = await graph.invoke({}, { recursionLimit: 500 });

    await completeRun(run.id, result.processedCount || 0, result.errors || []);

    return {
      ...run,
      status: (result.errors?.length || 0) > 0 ? "failed" : "completed",
      completedAt: new Date().toISOString(),
      issuesProcessed: result.processedCount || 0,
      errors: result.errors || [],
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Triage agent failed";
    await failRun(run.id, message);
    return {
      ...run,
      status: "failed",
      completedAt: new Date().toISOString(),
      errors: [{ message }],
    };
  }
}

export async function runReportAgent(
  trigger: AgentRun["trigger"] = "manual",
  dateRange?: { start: string; end: string }
): Promise<AgentRun> {
  const config = await getConfig();
  const run = await createRun("report", trigger);

  try {
    const graph = createReportGraph(config);
    const input = dateRange ? { dateRange } : {};
    const result = await graph.invoke(input);

    const errors = result.errors || [];
    await completeRun(run.id, 0, errors);

    return {
      ...run,
      status: errors.length > 0 ? "failed" : "completed",
      completedAt: new Date().toISOString(),
      errors,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Report agent failed";
    await failRun(run.id, message);
    return {
      ...run,
      status: "failed",
      completedAt: new Date().toISOString(),
      errors: [{ message }],
    };
  }
}
