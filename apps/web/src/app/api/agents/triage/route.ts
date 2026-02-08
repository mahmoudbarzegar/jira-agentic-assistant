import { NextResponse } from "next/server";
import { runTriageAgent, configRepo } from "@jira-assistant/core";

export async function POST() {
  try {
    const config = await configRepo.getConfig();
    if (!config.setupCompleted) {
      return NextResponse.json(
        { message: "Setup not completed. Please complete the setup wizard first." },
        { status: 400 }
      );
    }

    const result = await runTriageAgent("manual");
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Triage agent failed" },
      { status: 500 }
    );
  }
}
