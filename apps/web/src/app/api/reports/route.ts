import { NextRequest, NextResponse } from "next/server";
import { reportsRepo, readReport } from "@jira-assistant/core";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (id) {
      const meta = await reportsRepo.getReport(id);
      if (!meta) {
        return NextResponse.json({ message: "Report not found" }, { status: 404 });
      }
      const content = await readReport(meta.filePath);
      return NextResponse.json({ ...meta, content });
    }

    const reports = await reportsRepo.getAllReports();
    return NextResponse.json(reports);
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Failed to get reports" },
      { status: 500 }
    );
  }
}
