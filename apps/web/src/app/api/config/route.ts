import { NextRequest, NextResponse } from "next/server";
import { configRepo } from "@jira-assistant/core";

export async function GET() {
  try {
    const config = await configRepo.getConfig();
    // Strip the API token from the response for security
    const safeConfig = {
      ...config,
      jira: { ...config.jira, apiToken: config.jira.apiToken ? "***" : "" },
      llm: { ...config.llm, apiKey: config.llm.apiKey ? "***" : "" },
    };
    return NextResponse.json(safeConfig);
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Failed to get config" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();

    // If tokens are masked, preserve existing ones
    const currentConfig = await configRepo.getConfig();
    if (body.jira?.apiToken === "***") {
      body.jira.apiToken = currentConfig.jira.apiToken;
    }
    if (body.llm?.apiKey === "***") {
      body.llm.apiKey = currentConfig.llm.apiKey;
    }

    const config = await configRepo.saveConfig(body);
    return NextResponse.json(config);
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Failed to save config" },
      { status: 400 }
    );
  }
}
