export interface AgentRunError {
  message: string;
  issueKey?: string;
}

export interface AgentRun {
  id: string;
  agent: "triage" | "report";
  status: "running" | "completed" | "failed";
  trigger: "manual" | "scheduled";
  startedAt: string;
  completedAt: string | null;
  issuesProcessed: number;
  errors: AgentRunError[];
}

export interface ReportMeta {
  id: string;
  title: string;
  filePath: string;
  dateRange: {
    start: string;
    end: string;
  };
  stats: {
    totalIncoming: number;
    totalResolved: number;
    byCategory: Record<string, number>;
  };
  generatedAt: string;
}
