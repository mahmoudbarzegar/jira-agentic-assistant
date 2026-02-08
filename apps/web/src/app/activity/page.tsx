"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/layout/header";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api-client";
import { formatDateTime } from "@/lib/utils";
import { Loader2, CheckCircle2, AlertCircle, Clock } from "lucide-react";

export default function ActivityPage() {
  const [runs, setRuns] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await api.getAgentRuns();
        setRuns(data as Record<string, unknown>[]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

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
        title="Activity"
        description="History of all agent runs"
      />
      <div className="p-6">
        {runs.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <p>No activity yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {runs.map((run) => {
              const errors = (run.errors as { message: string; issueKey?: string }[]) || [];
              return (
                <div
                  key={run.id as string}
                  className="flex items-start gap-4 rounded-lg border p-4"
                >
                  <div className="mt-0.5">
                    {run.status === "completed" ? (
                      <CheckCircle2 className="h-5 w-5 text-green-500" />
                    ) : run.status === "failed" ? (
                      <AlertCircle className="h-5 w-5 text-red-500" />
                    ) : (
                      <Clock className="h-5 w-5 text-blue-500" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium capitalize">
                        {run.agent as string} Agent
                      </span>
                      <Badge
                        variant={
                          run.status === "completed"
                            ? "default"
                            : run.status === "failed"
                              ? "destructive"
                              : "secondary"
                        }
                      >
                        {run.status as string}
                      </Badge>
                      <Badge variant="outline">{run.trigger as string}</Badge>
                    </div>
                    <div className="mt-1 flex gap-4 text-sm text-muted-foreground">
                      <span>Started: {formatDateTime(run.startedAt as string)}</span>
                      {typeof run.completedAt === "string" && (
                        <span>Completed: {formatDateTime(run.completedAt)}</span>
                      )}
                      {Number(run.issuesProcessed) > 0 && (
                        <span>{Number(run.issuesProcessed)} issues processed</span>
                      )}
                    </div>
                    {errors.length > 0 && (
                      <div className="mt-2 space-y-1">
                        {errors.map((err, i) => (
                          <p key={i} className="text-sm text-red-600">
                            {err.issueKey && <span className="font-mono">[{err.issueKey}] </span>}
                            {err.message}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
