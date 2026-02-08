import { NextRequest, NextResponse } from "next/server";
import {
  getSchedulerStatus,
  refreshSchedules,
  configRepo,
} from "@jira-assistant/core";

export async function GET() {
  try {
    const status = getSchedulerStatus();
    const config = await configRepo.getConfig();
    return NextResponse.json({
      ...status,
      triageCron: config.scheduler.triageCron,
      reportCron: config.scheduler.reportCron,
      triageEnabled: config.scheduler.triageEnabled,
      reportEnabled: config.scheduler.reportEnabled,
    });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Failed to get scheduler status" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    await configRepo.updateSchedulerConfig(body);
    await refreshSchedules();
    const status = getSchedulerStatus();
    return NextResponse.json(status);
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Failed to update scheduler" },
      { status: 400 }
    );
  }
}
