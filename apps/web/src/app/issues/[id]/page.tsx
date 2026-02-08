"use client";

import { use } from "react";
import { useIssue } from "@/hooks/use-issues";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDateTime } from "@/lib/utils";

const severityColors: Record<string, string> = {
  critical: "bg-red-100 text-red-800",
  high: "bg-orange-100 text-orange-800",
  medium: "bg-yellow-100 text-yellow-800",
  low: "bg-green-100 text-green-800",
};

export default function IssueDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { issue, loading } = useIssue(id);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!issue) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-muted-foreground">Issue not found</p>
      </div>
    );
  }

  const triage = issue.triage as Record<string, unknown> | null;

  return (
    <div>
      <Header
        title={issue.key as string}
        description={issue.summary as string}
      />
      <div className="p-6 space-y-6">
        {/* Issue Details */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Issue Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Type</span>
                <span className="text-sm">{issue.issueType as string}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Status</span>
                <Badge variant="outline">{issue.status as string}</Badge>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Priority</span>
                <span className="text-sm">{issue.priority as string}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Assignee</span>
                <span className="text-sm">{(issue.assignee as string) || "Unassigned"}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Reporter</span>
                <span className="text-sm">{issue.reporter as string}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Created</span>
                <span className="text-sm">{formatDateTime(issue.created as string)}</span>
              </div>
              {(issue.labels as string[])?.length > 0 && (
                <>
                  <Separator />
                  <div>
                    <span className="text-sm text-muted-foreground">Labels</span>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {(issue.labels as string[]).map((l) => (
                        <Badge key={l} variant="secondary">{l}</Badge>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Description */}
          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm whitespace-pre-wrap">
                {(issue.description as string) || "No description provided."}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Triage Results */}
        {triage && (
          <>
            <Card>
              <CardHeader>
                <CardTitle>AI Triage Analysis</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-3">
                  <div>
                    <span className="text-xs text-muted-foreground">Category</span>
                    <p className="text-sm font-medium">{triage.category as string} / {triage.subcategory as string}</p>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground">Severity</span>
                    <p>
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2 py-0.5 text-xs font-medium",
                          severityColors[triage.severity as string] || ""
                        )}
                      >
                        {triage.severity as string}
                      </span>
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground">Estimated Effort</span>
                    <p className="text-sm font-medium uppercase">{triage.estimatedEffort as string}</p>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="text-sm font-medium mb-1">AI Summary</h4>
                  <p className="text-sm text-muted-foreground">{triage.aiSummary as string}</p>
                </div>

                <Separator />

                <div>
                  <h4 className="text-sm font-medium mb-1">Proposed Solution</h4>
                  <p className="text-sm text-muted-foreground">{triage.proposedSolution as string}</p>
                </div>

                {(triage.tags as string[])?.length > 0 && (
                  <>
                    <Separator />
                    <div>
                      <h4 className="text-sm font-medium mb-1">Tags</h4>
                      <div className="flex flex-wrap gap-1">
                        {(triage.tags as string[]).map((t) => (
                          <Badge key={t} variant="secondary">{t}</Badge>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Similar Issues */}
            {(triage.similarIssues as unknown[])?.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Similar Issues</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {(triage.similarIssues as { key: string; summary: string; similarity: number }[]).map(
                      (sim) => (
                        <div
                          key={sim.key}
                          className="flex items-center justify-between rounded-lg border p-3"
                        >
                          <div>
                            <span className="text-sm font-medium text-primary">
                              {sim.key}
                            </span>
                            <span className="ml-2 text-sm">{sim.summary}</span>
                          </div>
                          <Badge variant="outline">
                            {Math.round(sim.similarity * 100)}%
                          </Badge>
                        </div>
                      )
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </div>
  );
}
