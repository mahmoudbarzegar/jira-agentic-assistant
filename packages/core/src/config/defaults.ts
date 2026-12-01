import type { AppConfig } from "../types/config.js";

export const DEFAULT_CONFIG: AppConfig = {
  jira: {
    host: "",
    username: "",
    password: "",
    projectKey: "",
    jqlFilter: "",
  },
  llm: {
    provider: "openai",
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
};
