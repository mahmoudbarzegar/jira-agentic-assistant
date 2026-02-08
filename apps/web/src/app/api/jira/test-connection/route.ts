import { NextRequest, NextResponse } from "next/server";
import { testJiraConnection, configRepo } from "@jira-assistant/core";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // If token is masked, use existing one
    if (body.apiToken === "***") {
      const currentConfig = await configRepo.getConfig();
      body.apiToken = currentConfig.jira.apiToken;
    }

    const result = await testJiraConnection(body);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Connection test failed",
      },
      { status: 500 }
    );
  }
}
