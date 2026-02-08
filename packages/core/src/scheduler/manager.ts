import cron from "node-cron";
import type { ScheduledTask } from "node-cron";
import { getConfig } from "../db/repositories/config.repository.js";
import { runTriageAgent, runReportAgent } from "./jobs.js";

let triageTask: ScheduledTask | null = null;
let reportTask: ScheduledTask | null = null;
let initialized = false;

export async function initScheduler(): Promise<void> {
  if (initialized) return;
  initialized = true;

  await refreshSchedules();
}

export async function refreshSchedules(): Promise<void> {
  const config = await getConfig();

  if (triageTask) {
    triageTask.stop();
    triageTask = null;
  }
  if (reportTask) {
    reportTask.stop();
    reportTask = null;
  }

  if (config.scheduler.triageEnabled && config.setupCompleted) {
    triageTask = cron.schedule(config.scheduler.triageCron, async () => {
      console.log("[Scheduler] Running triage agent...");
      try {
        await runTriageAgent("scheduled");
        console.log("[Scheduler] Triage agent completed.");
      } catch (error) {
        console.error("[Scheduler] Triage agent failed:", error);
      }
    });
    console.log(
      `[Scheduler] Triage scheduled: ${config.scheduler.triageCron}`
    );
  }

  if (config.scheduler.reportEnabled && config.setupCompleted) {
    reportTask = cron.schedule(config.scheduler.reportCron, async () => {
      console.log("[Scheduler] Running report agent...");
      try {
        await runReportAgent("scheduled");
        console.log("[Scheduler] Report agent completed.");
      } catch (error) {
        console.error("[Scheduler] Report agent failed:", error);
      }
    });
    console.log(
      `[Scheduler] Report scheduled: ${config.scheduler.reportCron}`
    );
  }
}

export function getSchedulerStatus(): {
  triageActive: boolean;
  reportActive: boolean;
} {
  return {
    triageActive: triageTask !== null,
    reportActive: reportTask !== null,
  };
}

export function stopScheduler(): void {
  if (triageTask) {
    triageTask.stop();
    triageTask = null;
  }
  if (reportTask) {
    reportTask.stop();
    reportTask = null;
  }
  initialized = false;
}
