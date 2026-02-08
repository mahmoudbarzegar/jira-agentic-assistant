import { z } from "zod";
import { ROLES } from "../types/roles.js";

export const jiraConfigSchema = z.object({
  host: z.string().url("Must be a valid URL"),
  email: z.string().email("Must be a valid email"),
  apiToken: z.string().min(1, "API token is required"),
  projectKey: z.string().min(1, "Project key is required"),
  jqlFilter: z.string().optional(),
});

export const llmConfigSchema = z
  .object({
  provider: z.enum(["openai", "ollama", "openai-compatible"]),
  apiKey: z.string().optional(),
  baseUrl: z.string().url().optional(),
  model: z.string().min(1, "Model name is required"),
  temperature: z.number().min(0).max(2).default(0.3),
  })
  .superRefine((value, ctx) => {
    if (value.provider === "openai-compatible" && !value.baseUrl) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "baseUrl is required for openai-compatible provider",
        path: ["baseUrl"],
      });
    }
  });

export const schedulerConfigSchema = z.object({
  triageEnabled: z.boolean().default(false),
  triageCron: z.string().default("0 */4 * * *"),
  reportEnabled: z.boolean().default(false),
  reportCron: z.string().default("0 9 * * 1"),
});

export const appConfigSchema = z.object({
  jira: jiraConfigSchema,
  llm: llmConfigSchema,
  role: z.enum(ROLES),
  writeMode: z.enum(["read-only", "write-to-jira"]).default("read-only"),
  scheduler: schedulerConfigSchema,
  setupCompleted: z.boolean().default(false),
});

export const triageOutputSchema = z.object({
  category: z.enum([
    "bug",
    "feature-request",
    "improvement",
    "question",
    "task",
  ]),
  subcategory: z.string(),
  aiSummary: z.string(),
  severity: z.enum(["critical", "high", "medium", "low"]),
  estimatedEffort: z.enum(["xs", "s", "m", "l", "xl"]),
  tags: z.array(z.string()),
  proposedSolution: z.string(),
});

export const similarIssueSchema = z.object({
  key: z.string(),
  summary: z.string(),
  similarity: z.number().min(0).max(1),
});

export type AppConfigInput = z.infer<typeof appConfigSchema>;
export type TriageOutput = z.infer<typeof triageOutputSchema>;
