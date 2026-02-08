"use client";

import { use, useEffect, useState } from "react";
import { Header } from "@/components/layout/header";
import { Card, CardContent } from "@/components/ui/card";
import { api } from "@/lib/api-client";
import { Loader2 } from "lucide-react";
import ReactMarkdown from "react-markdown";

export default function ReportDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [report, setReport] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await api.getReportContent(id);
        setReport(data as Record<string, unknown>);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!report) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-muted-foreground">Report not found</p>
      </div>
    );
  }

  return (
    <div>
      <Header title={report.title as string} />
      <div className="p-6">
        <Card>
          <CardContent className="p-6 prose prose-sm max-w-none">
            <ReactMarkdown>{report.content as string}</ReactMarkdown>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
