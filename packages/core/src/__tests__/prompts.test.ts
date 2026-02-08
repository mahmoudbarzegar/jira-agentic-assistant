import { describe, it, expect } from "vitest";
import {
  getTriageSystemPrompt,
  getCategorizationPrompt,
  getSimilarIssuesPrompt,
  getSolutionPrompt,
} from "../llm/prompts/triage.js";
import { getReportSystemPrompt, getReportGenerationPrompt } from "../llm/prompts/report.js";

describe("triage prompts", () => {
  it("getTriageSystemPrompt includes role context", () => {
    const prompt = getTriageSystemPrompt("developer");
    expect(prompt).toContain("triages Jira issues");
    expect(prompt).toContain("Technical root cause");
  });

  it("getCategorizationPrompt includes issue details", () => {
    const prompt = getCategorizationPrompt(
      "Login button broken",
      "Users cannot click the login button",
      "Bug",
      "High",
      ["frontend"]
    );
    expect(prompt).toContain("Login button broken");
    expect(prompt).toContain("Users cannot click");
    expect(prompt).toContain("Bug");
    expect(prompt).toContain("frontend");
    expect(prompt).toContain("JSON");
  });

  it("getSimilarIssuesPrompt returns empty for no existing issues", () => {
    const prompt = getSimilarIssuesPrompt(
      { key: "PROJ-1", summary: "Test", description: "Desc" },
      []
    );
    expect(prompt).toBe("");
  });

  it("getSimilarIssuesPrompt includes existing issues", () => {
    const prompt = getSimilarIssuesPrompt(
      { key: "PROJ-1", summary: "Test", description: "Desc" },
      [{ key: "PROJ-2", summary: "Similar issue", aiSummary: "Summary" }]
    );
    expect(prompt).toContain("PROJ-2");
    expect(prompt).toContain("Similar issue");
  });

  it("getSolutionPrompt includes context", () => {
    const prompt = getSolutionPrompt(
      "Fix auth",
      "Authentication broken",
      "bug",
      "high",
      [{ key: "PROJ-2", summary: "Auth was fixed before" }]
    );
    expect(prompt).toContain("Fix auth");
    expect(prompt).toContain("PROJ-2");
  });
});

describe("report prompts", () => {
  it("getReportSystemPrompt includes role context", () => {
    const prompt = getReportSystemPrompt("project-manager");
    expect(prompt).toContain("weekly Jira project reports");
    expect(prompt).toContain("Timeline");
  });

  it("getReportGenerationPrompt includes stats", () => {
    const prompt = getReportGenerationPrompt({
      dateRange: { start: "2026-01-01", end: "2026-01-07" },
      totalIncoming: 15,
      totalResolved: 10,
      byCategory: { bug: 5, "feature-request": 10 },
      bySeverity: { high: 3, medium: 12 },
      byEffort: { s: 5, m: 10 },
      topIssues: [{ key: "PROJ-1", summary: "Critical bug", severity: "critical", category: "bug" }],
      unresolvedCritical: [],
    });
    expect(prompt).toContain("15");
    expect(prompt).toContain("10");
    expect(prompt).toContain("bug: 5");
    expect(prompt).toContain("PROJ-1");
  });
});
