import { Annotation } from "@langchain/langgraph";
import type { TriagedIssue, TriageResult } from "../../types/jira.js";

export const TriageState = Annotation.Root({
  issues: Annotation<TriagedIssue[]>({ reducer: (_, b) => b, default: () => [] }),
  currentIndex: Annotation<number>({ reducer: (_, b) => b, default: () => 0 }),
  currentIssue: Annotation<TriagedIssue | null>({ reducer: (_, b) => b, default: () => null }),
  currentTriage: Annotation<Partial<TriageResult> | null>({ reducer: (_, b) => b, default: () => null }),
  processedCount: Annotation<number>({ reducer: (_, b) => b, default: () => 0 }),
  errors: Annotation<{ message: string; issueKey?: string }[]>({
    reducer: (a, b) => [...a, ...b],
    default: () => [],
  }),
  completed: Annotation<boolean>({ reducer: (_, b) => b, default: () => false }),
});

export type TriageStateType = typeof TriageState.State;
