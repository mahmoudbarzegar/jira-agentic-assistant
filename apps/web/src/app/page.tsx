"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api-client";
import { formatDateTime, timeAgo } from "@/lib/utils";
import { Play, FileText, ListTodo, Activity, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

interface DashboardData {
  config: Record<string, unknown> | null;
  issues: Record<string, unknown>[];
  runs: Record<string, unknown>[];
  reports: Record<string, unknown>[];
}

export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData>({
    config: null,
    issues: [],
    runs: [],
    reports: [],
  });
  const [loading, setLoading] = useState(true);
  const [triaging, setTriaging] = useState(false);
  const [reporting, setReporting] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [config, issues, runs, reports] = await Promise.all([
          api.getConfig().catch(() => null),
          api.getIssues().catch(() => []),
          api.getAgentRuns().catch(() => []),
          api.getReports().catch(() => []),
        ]);

        const cfg = config as Record<string, unknown> | null;
        if (cfg && !cfg.setupCompleted) {
          router.push("/setup");
          return;
        }

        setData({
          config: cfg,
          issues: issues as Record<string, unknown>[],
          runs: runs as Record<string, unknown>[],
          reports: reports as Record<string, unknown>[],
        });
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [router]);

  const handleRunTriage = async () => {
    setTriaging(true);
    try {
      await api.runTriage();
      const [issues, runs] = await Promise.all([
        api.getIssues(),
        api.getAgentRuns(),
      ]);
      setData((d) => ({
        ...d,
        issues: issues as Record<string, unknown>[],
        runs: runs as Record<string, unknown>[],
      }));
    } catch (e) {
      console.error("Triage failed:", e);
    } finally {
      setTriaging(false);
    }
  };

  const handleRunReport = async () => {
    setReporting(true);
    try {
      await api.runReport();
      const [reports, runs] = await Promise.all([
        api.getReports(),
        api.getAgentRuns(),
      ]);
      setData((d) => ({
        ...d,
        reports: reports as Record<string, unknown>[],
        runs: runs as Record<string, unknown>[],
      }));
    } catch (e) {
      console.error("Report failed:", e);
    } finally {
      setReporting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const triaged = data.issues.filter(
    (i) => i.triage !== null && i.triage !== undefined
  );
  const untriaged = data.issues.filter(
    (i) => i.triage === null || i.triage === undefined
  );
  const recentRuns = data.runs.slice(0, 5);

  return (
    <div>
      <Header
        title="Dashboard"
        description="Overview of your Jira triage and reporting"
        actions={
          <div className="flex gap-2">
            <Button onClick={handleRunTriage} disabled={triaging}>
              {triaging ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Play className="h-4 w-4" />
              )}
              Run Triage
            </Button>
            <Button variant="outline" onClick={handleRunReport} disabled={reporting}>
              {reporting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <FileText className="h-4 w-4" />
              )}
              Generate Report
            </Button>
          </div>
        }
      />

      <div className="p-6 space-y-6">
        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Issues</CardTitle>
              <ListTodo className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{data.issues.length}</div>
              <p className="text-xs text-muted-foreground">
                {untriaged.length} untriaged
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Triaged</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{triaged.length}</div>
              <p className="text-xs text-muted-foreground">
                {data.issues.length > 0
                  ? `${Math.round((triaged.length / data.issues.length) * 100)}%`
                  : "0%"}{" "}
                complete
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Reports</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{data.reports.length}</div>
              <p className="text-xs text-muted-foreground">generated</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Agent Runs</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{data.runs.length}</div>
              <p className="text-xs text-muted-foreground">total executions</p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest agent runs and events</CardDescription>
          </CardHeader>
          <CardContent>
            {recentRuns.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">
                No activity yet. Run the triage agent to get started.
              </p>
            ) : (
              <div className="space-y-3">
                {recentRuns.map((run) => (
                  <div
                    key={run.id as string}
                    className="flex items-center justify-between rounded-lg border p-3"
                  >
                    <div className="flex items-center gap-3">
                      {run.status === "completed" ? (
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                      ) : run.status === "failed" ? (
                        <AlertCircle className="h-4 w-4 text-red-500" />
                      ) : (
                        <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
                      )}
                      <div>
                        <p className="text-sm font-medium capitalize">
                          {run.agent as string} Agent
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {run.trigger as string} &middot;{" "}
                          {timeAgo(run.startedAt as string)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {(run.issuesProcessed as number) > 0 && (
                        <span className="text-xs text-muted-foreground">
                          {run.issuesProcessed as number} issues
                        </span>
                      )}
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
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
