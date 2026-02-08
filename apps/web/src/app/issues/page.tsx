"use client";

import { useIssues } from "@/hooks/use-issues";
import { Header } from "@/components/layout/header";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/utils";

const severityColors: Record<string, string> = {
  critical: "bg-red-100 text-red-800",
  high: "bg-orange-100 text-orange-800",
  medium: "bg-yellow-100 text-yellow-800",
  low: "bg-green-100 text-green-800",
};

export default function IssuesPage() {
  const { issues, loading } = useIssues();

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div>
      <Header
        title="Issues"
        description={`${issues.length} issues tracked`}
      />
      <div className="p-6">
        {issues.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <p>No issues yet. Run the triage agent from the dashboard to fetch and analyze issues.</p>
          </div>
        ) : (
          <div className="rounded-lg border">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-4 py-3 text-left text-sm font-medium">Key</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">Summary</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">Status</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">Category</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">Severity</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">Effort</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">Created</th>
                </tr>
              </thead>
              <tbody>
                {issues.map((issue) => {
                  const triage = issue.triage as Record<string, unknown> | null;
                  return (
                    <tr key={issue.key as string} className="border-b hover:bg-muted/30">
                      <td className="px-4 py-3">
                        <Link
                          href={`/issues/${issue.key}`}
                          className="text-sm font-medium text-primary hover:underline"
                        >
                          {issue.key as string}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-sm max-w-md truncate">
                        {issue.summary as string}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="outline">{issue.status as string}</Badge>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {triage ? (triage.category as string) : (
                          <span className="text-muted-foreground">Pending</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {triage ? (
                          <span
                            className={cn(
                              "inline-flex rounded-full px-2 py-0.5 text-xs font-medium",
                              severityColors[triage.severity as string] || ""
                            )}
                          >
                            {triage.severity as string}
                          </span>
                        ) : (
                          <span className="text-sm text-muted-foreground">-</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm uppercase">
                        {triage
                          ? (triage.estimatedEffort as string)
                          : "-"}
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {formatDate(issue.created as string)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
