
import { NextRequest, NextResponse } from "next/server";
import { configRepo } from "@jira-assistant/core";


function maskSecrets(config: Awaited<ReturnType<typeof configRepo.getConfig>>) {
  return {
    ...config,
    jira: {
      ...config.jira,
      password: config.jira.password ? "***" : "",
    },
    llm: {
      ...config.llm,
      apiKey: config.llm.apiKey ? "***" : "",
    },
  };
}

export async function GET() {
  try {
    const config = await configRepo.getConfig();
    return NextResponse.json(maskSecrets(config));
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

    const currentConfig = await configRepo.getConfig();

    if (body.jira?.password === "***") {
      body.jira.password = currentConfig.jira.password;
    }

    if (body.llm?.apiKey === "***") {
      body.llm.apiKey = currentConfig.llm.apiKey;
    }

    const config = await configRepo.saveConfig(body);
    return NextResponse.json(maskSecrets(config));
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Failed to save config" },
      { status: 400 }
    );
  }
}
