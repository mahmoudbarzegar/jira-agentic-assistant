import { NextResponse } from "next/server";
import { agentRunsRepo } from "@jira-assistant/core";

export async function GET() {
  try {
    const runs = await agentRunsRepo.getRecentRuns(50);
    return NextResponse.json(runs);
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Failed to get runs" },
      { status: 500 }
    );
  }
}
