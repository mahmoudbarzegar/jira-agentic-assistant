
import { Version2Client } from "jira.js";
import type { JiraConfig } from "../types/config.js";

let clientInstance: Version2Client | null = null;
let currentConfig: JiraConfig | null = null;

export function createJiraClient(config: JiraConfig): Version2Client {
  if (
    clientInstance &&
    currentConfig &&
    currentConfig.host === config.host &&
    currentConfig.username === config.username &&
    currentConfig.password === config.password
  ) {
    return clientInstance;
  }

  clientInstance = new Version2Client({
    host: config.host,
    baseRequestConfig: {
      auth: {
        username: config.username,
        password: config.password,
      },
    },
  });

  currentConfig = { ...config };
  return clientInstance;
}

export async function testJiraConnection(
  config: JiraConfig
): Promise<{ success: boolean; message: string; projectName?: string }> {
  try {
    const client = createJiraClient(config);
    const project = await client.projects.getProject({
      projectIdOrKey: config.projectKey,
    });

    return {
      success: true,
      message: `Connected to project: ${project.name}`,
      projectName: project.name,
    };
  } catch (error) {
    if (typeof error === "object" && error !== null && "response" in error) {
      const response = (error as {
        response?: {
          status?: number;
          data?: unknown;
          config?: { url?: string };
        };
      }).response;

      console.error("Jira API Error:", {
        status: response?.status,
        data: response?.data,
        url: response?.config?.url,
      });
    } else {
      console.error("Jira Connection Error:", error);
    }

    const message =
      error instanceof Error ? error.message : "Unknown error occurred";

    return { success: false, message: `Connection failed: ${message}` };
  }
}
