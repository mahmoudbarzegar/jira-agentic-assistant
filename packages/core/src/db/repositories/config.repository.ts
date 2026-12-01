import { getConfigDb } from "../database.js";
import { DEFAULT_CONFIG } from "../../config/defaults.js";
import { appConfigSchema } from "../../config/schemas.js";
import type { AppConfig } from "../../types/config.js";

const CONFIG_PATH = "/config";

export async function getConfig(): Promise<AppConfig> {
  const db = getConfigDb();
  try {
    const data = await db.getData(CONFIG_PATH);
    return {
      ...DEFAULT_CONFIG,
      ...data,
      jira: { ...DEFAULT_CONFIG.jira, ...data.jira },
      llm: { ...DEFAULT_CONFIG.llm, ...data.llm },
      scheduler: { ...DEFAULT_CONFIG.scheduler, ...data.scheduler },
    };
  } catch {
    return DEFAULT_CONFIG;
  }
}

export async function saveConfig(config: Partial<AppConfig>): Promise<AppConfig> {
  const db = getConfigDb();
  const current = await getConfig();
  const merged = {
    ...current,
    ...config,
    jira: { ...current.jira, ...config.jira },
    llm: { ...current.llm, ...config.llm },
    scheduler: { ...current.scheduler, ...config.scheduler },
  };  
  const validated = appConfigSchema.parse(merged);
  await db.push(CONFIG_PATH, validated, true);
  return validated;
}

export async function updateJiraConfig(
  jira: AppConfig["jira"]
): Promise<AppConfig> {
  return saveConfig({ jira });
}

export async function updateLlmConfig(
  llm: AppConfig["llm"]
): Promise<AppConfig> {
  return saveConfig({ llm });
}

export async function updateSchedulerConfig(
  scheduler: AppConfig["scheduler"]
): Promise<AppConfig> {
  return saveConfig({ scheduler });
}

export async function isSetupCompleted(): Promise<boolean> {
  const config = await getConfig();
  return config.setupCompleted;
}

export async function completeSetup(): Promise<AppConfig> {
  return saveConfig({ setupCompleted: true });
}
