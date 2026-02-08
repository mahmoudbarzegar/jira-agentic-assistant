import { describe, it, expect } from "vitest";
import {
  appConfigSchema,
  jiraConfigSchema,
  llmConfigSchema,
  triageOutputSchema,
} from "../config/schemas.js";

describe("jiraConfigSchema", () => {
  it("validates a correct Jira config", () => {
    const result = jiraConfigSchema.safeParse({
      host: "https://test.atlassian.net",
      email: "test@example.com",
      apiToken: "token123",
      projectKey: "PROJ",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid host URL", () => {
    const result = jiraConfigSchema.safeParse({
      host: "not-a-url",
      email: "test@example.com",
      apiToken: "token123",
      projectKey: "PROJ",
    });
    expect(result.success).toBe(false);
  });

  it("rejects missing email", () => {
    const result = jiraConfigSchema.safeParse({
      host: "https://test.atlassian.net",
      email: "",
      apiToken: "token123",
      projectKey: "PROJ",
    });
    expect(result.success).toBe(false);
  });

  it("accepts optional jqlFilter", () => {
    const result = jiraConfigSchema.safeParse({
      host: "https://test.atlassian.net",
      email: "test@example.com",
      apiToken: "token123",
      projectKey: "PROJ",
      jqlFilter: "status != Done",
    });
    expect(result.success).toBe(true);
  });
});

describe("llmConfigSchema", () => {
  it("validates OpenAI config", () => {
    const result = llmConfigSchema.safeParse({
      provider: "openai",
      apiKey: "sk-test",
      model: "gpt-4o-mini",
      temperature: 0.3,
    });
    expect(result.success).toBe(true);
  });

  it("validates Ollama config", () => {
    const result = llmConfigSchema.safeParse({
      provider: "ollama",
      baseUrl: "http://localhost:11434",
      model: "llama3",
      temperature: 0.5,
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid provider", () => {
    const result = llmConfigSchema.safeParse({
      provider: "invalid",
      model: "test",
      temperature: 0.3,
    });
    expect(result.success).toBe(false);
  });

  it("clamps temperature between 0 and 2", () => {
    const result = llmConfigSchema.safeParse({
      provider: "openai",
      model: "gpt-4o",
      temperature: 3.0,
    });
    expect(result.success).toBe(false);
  });
});

describe("triageOutputSchema", () => {
  it("validates a correct triage output", () => {
    const result = triageOutputSchema.safeParse({
      category: "bug",
      subcategory: "ui-bug",
      aiSummary: "Test summary",
      severity: "high",
      estimatedEffort: "m",
      tags: ["frontend", "ui"],
      proposedSolution: "Fix the component",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid category", () => {
    const result = triageOutputSchema.safeParse({
      category: "invalid-category",
      subcategory: "test",
      aiSummary: "Test",
      severity: "high",
      estimatedEffort: "m",
      tags: [],
      proposedSolution: "Fix it",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid severity", () => {
    const result = triageOutputSchema.safeParse({
      category: "bug",
      subcategory: "test",
      aiSummary: "Test",
      severity: "ultra-critical",
      estimatedEffort: "m",
      tags: [],
      proposedSolution: "Fix it",
    });
    expect(result.success).toBe(false);
  });
});

describe("appConfigSchema", () => {
  it("validates a complete app config", () => {
    const result = appConfigSchema.safeParse({
      jira: {
        host: "https://test.atlassian.net",
        email: "test@example.com",
        apiToken: "token",
        projectKey: "TEST",
      },
      llm: {
        provider: "openai",
        apiKey: "sk-test",
        model: "gpt-4o-mini",
        temperature: 0.3,
      },
      role: "product-owner",
      writeMode: "read-only",
      scheduler: {
        triageEnabled: false,
        triageCron: "0 */4 * * *",
        reportEnabled: false,
        reportCron: "0 9 * * 1",
      },
      setupCompleted: false,
    });
    expect(result.success).toBe(true);
  });

  it("applies defaults for optional fields", () => {
    const result = appConfigSchema.parse({
      jira: {
        host: "https://test.atlassian.net",
        email: "test@example.com",
        apiToken: "token",
        projectKey: "TEST",
      },
      llm: {
        provider: "openai",
        model: "gpt-4o-mini",
        temperature: 0.3,
      },
      role: "developer",
      scheduler: {
        triageEnabled: false,
        triageCron: "0 */4 * * *",
        reportEnabled: false,
        reportCron: "0 9 * * 1",
      },
      setupCompleted: true,
    });
    expect(result.writeMode).toBe("read-only");
  });
});
