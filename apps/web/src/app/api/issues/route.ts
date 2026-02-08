import { NextRequest, NextResponse } from "next/server";
import { issuesRepo } from "@jira-assistant/core";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const key = searchParams.get("key");

    if (key) {
      const issue = await issuesRepo.getIssue(key);
      if (!issue) {
        return NextResponse.json({ message: "Issue not found" }, { status: 404 });
      }
      return NextResponse.json(issue);
    }

    const issues = await issuesRepo.getAllIssues();
    return NextResponse.json(issues);
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Failed to get issues" },
      { status: 500 }
    );
  }
}
