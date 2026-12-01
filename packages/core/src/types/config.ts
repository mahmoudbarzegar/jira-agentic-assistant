import type { Role } from "./roles.js";

export interface JiraConfig {
  host: string;
  username: string;
  password: string;
  projectKey: string;
  jqlFilter?: string;
}

export interface LlmConfig {
  provider: "openai" | "ollama" | "openai-compatible";
  apiKey?: string;
  baseUrl?: string;
  model: string;
  temperature: number;
}

export interface SchedulerConfig {
  triageEnabled: boolean;
  triageCron: string;
  reportEnabled: boolean;
  reportCron: string;
}

export interface AppConfig {
  jira: JiraConfig;
  llm: LlmConfig;
  role: Role;
  writeMode: "read-only" | "write-to-jira";
  scheduler: SchedulerConfig;
  setupCompleted: boolean;
}
