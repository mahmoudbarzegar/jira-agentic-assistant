import { NextRequest, NextResponse } from "next/server";
import { runReportAgent, configRepo } from "@jira-assistant/core";

function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime());
}

export async function POST(request: NextRequest) {
  try {
    const config = await configRepo.getConfig();
    if (!config.setupCompleted) {
      return NextResponse.json(
        { message: "Setup not completed. Please complete the setup wizard first." },
        { status: 400 }
      );
    }

    const body = await request.json().catch(() => ({}));
    let dateRange: { start: string; end: string } | undefined;
    if (body.start || body.end) {
      if (!body.start || !body.end) {
        return NextResponse.json(
          { message: "Both start and end dates are required." },
          { status: 400 }
        );
      }
      if (!isIsoDate(body.start) || !isIsoDate(body.end)) {
        return NextResponse.json(
          { message: "Dates must be in YYYY-MM-DD format." },
          { status: 400 }
        );
      }
      if (new Date(body.start) > new Date(body.end)) {
        return NextResponse.json(
          { message: "start must be before or equal to end." },
          { status: 400 }
        );
      }
      dateRange = { start: body.start, end: body.end };
    }

    const result = await runReportAgent("manual", dateRange);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Report agent failed" },
      { status: 500 }
    );
  }
}
