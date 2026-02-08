"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api-client";

export function useIssues() {
  const [issues, setIssues] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchIssues = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.getIssues();
      setIssues(data as Record<string, unknown>[]);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load issues");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchIssues();
  }, [fetchIssues]);

  return { issues, loading, error, refetch: fetchIssues };
}

export function useIssue(key: string) {
  const [issue, setIssue] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetch() {
      try {
        setLoading(true);
        const data = await api.getIssue(key);
        setIssue(data as Record<string, unknown>);
        setError(null);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load issue");
      } finally {
        setLoading(false);
      }
    }
    fetch();
  }, [key]);

  return { issue, loading, error };
}
