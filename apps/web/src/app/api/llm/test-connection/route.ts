import { NextRequest, NextResponse } from "next/server";
import { testLlmConnection, configRepo } from "@jira-assistant/core";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // If API key is masked, use existing one
    if (body.apiKey === "***") {
      const currentConfig = await configRepo.getConfig();
      body.apiKey = currentConfig.llm.apiKey;
    }

    const result = await testLlmConnection(body);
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
