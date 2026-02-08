import { Annotation } from "@langchain/langgraph";

export interface ReportData {
  dateRange: { start: string; end: string };
  totalIncoming: number;
  totalResolved: number;
  byCategory: Record<string, number>;
  bySeverity: Record<string, number>;
  byEffort: Record<string, number>;
  topIssues: { key: string; summary: string; severity: string; category: string }[];
  unresolvedCritical: { key: string; summary: string }[];
}

export const ReportState = Annotation.Root({
  dateRange: Annotation<{ start: string; end: string }>({
    reducer: (_, b) => b,
    default: () => ({
      start: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      end: new Date().toISOString().split("T")[0],
    }),
  }),
  reportData: Annotation<ReportData | null>({ reducer: (_, b) => b, default: () => null }),
  analysis: Annotation<string>({ reducer: (_, b) => b, default: () => "" }),
  markdownContent: Annotation<string>({ reducer: (_, b) => b, default: () => "" }),
  reportId: Annotation<string>({ reducer: (_, b) => b, default: () => "" }),
  errors: Annotation<{ message: string }[]>({
    reducer: (a, b) => [...a, ...b],
    default: () => [],
  }),
});

export type ReportStateType = typeof ReportState.State;
