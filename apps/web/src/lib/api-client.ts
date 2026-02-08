const BASE_URL = "/api";

async function request<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(error.message || `Request failed: ${res.status}`);
  }

  return res.json();
}

export const api = {
  // Config
  getConfig: () => request("/config"),
  saveConfig: (config: unknown) =>
    request("/config", { method: "PUT", body: JSON.stringify(config) }),

  // Jira
  testJiraConnection: (config: unknown) =>
    request<{ success: boolean; message: string; projectName?: string }>(
      "/jira/test-connection",
      { method: "POST", body: JSON.stringify(config) }
    ),

  // LLM
  testLlmConnection: (config: unknown) =>
    request<{ success: boolean; message: string }>(
      "/llm/test-connection",
      { method: "POST", body: JSON.stringify(config) }
    ),

  // Agents
  runTriage: () =>
    request("/agents/triage", { method: "POST" }),
  runReport: (dateRange?: { start: string; end: string }) =>
    request("/agents/report", {
      method: "POST",
      body: JSON.stringify(dateRange || {}),
    }),
  getAgentRuns: () => request("/agents/runs"),

  // Issues
  getIssues: () => request("/issues"),
  getIssue: (key: string) => request(`/issues?key=${key}`),

  // Reports
  getReports: () => request("/reports"),
  getReportContent: (id: string) => request(`/reports?id=${id}`),

  // Scheduler
  getSchedulerStatus: () => request("/scheduler"),
  updateScheduler: (config: unknown) =>
    request("/scheduler", { method: "PUT", body: JSON.stringify(config) }),
};
