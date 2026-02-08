export interface SimilarIssue {
  key: string;
  summary: string;
  similarity: number;
}

export interface TriageResult {
  category: string;
  subcategory: string;
  aiSummary: string;
  severity: "critical" | "high" | "medium" | "low";
  estimatedEffort: "xs" | "s" | "m" | "l" | "xl";
  similarIssues: SimilarIssue[];
  proposedSolution: string;
  tags: string[];
  triageDate: string;
}

export interface TriagedIssue {
  key: string;
  summary: string;
  description: string;
  status: string;
  issueType: string;
  priority: string;
  assignee: string | null;
  reporter: string;
  created: string;
  labels: string[];
  triage: TriageResult | null;
  commentPosted: boolean;
}
