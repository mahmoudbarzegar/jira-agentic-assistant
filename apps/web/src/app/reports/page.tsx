"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api-client";
import { formatDate } from "@/lib/utils";
import { FileText, Loader2, Play } from "lucide-react";

export default function ReportsPage() {
  const [reports, setReports] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const data = await api.getReports();
        setReports(data as Record<string, unknown>[]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      await api.runReport();
      const data = await api.getReports();
      setReports(data as Record<string, unknown>[]);
    } finally {
      setGenerating(false);
    }
  };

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
        title="Reports"
        description="AI-generated weekly reports"
        actions={
          <Button onClick={handleGenerate} disabled={generating}>
            {generating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Play className="h-4 w-4" />
            )}
            Generate Report
          </Button>
        }
      />
      <div className="p-6">
        {reports.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>No reports yet. Click &ldquo;Generate Report&rdquo; to create one.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {reports.map((report) => {
              const dr = report.dateRange as { start: string; end: string };
              const stats = report.stats as Record<string, unknown>;
              return (
                <Link key={report.id as string} href={`/reports/${report.id}`}>
                  <Card className="hover:bg-muted/30 transition-colors cursor-pointer">
                    <CardHeader className="flex flex-row items-center justify-between">
                      <CardTitle className="text-base">
                        {report.title as string}
                      </CardTitle>
                      <span className="text-xs text-muted-foreground">
                        {formatDate(report.generatedAt as string)}
                      </span>
                    </CardHeader>
                    <CardContent>
                      <div className="flex gap-4 text-sm text-muted-foreground">
                        <span>Period: {dr.start} to {dr.end}</span>
                        <Badge variant="secondary">
                          {stats.totalIncoming as number} incoming
                        </Badge>
                        <Badge variant="secondary">
                          {stats.totalResolved as number} resolved
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
