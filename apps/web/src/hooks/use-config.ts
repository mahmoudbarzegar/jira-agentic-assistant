"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api-client";

export function useConfig() {
  const [config, setConfig] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchConfig = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.getConfig();
      setConfig(data as Record<string, unknown>);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load config");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchConfig();
  }, [fetchConfig]);

  const saveConfig = async (newConfig: unknown) => {
    try {
      const data = await api.saveConfig(newConfig);
      setConfig(data as Record<string, unknown>);
      return data;
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Failed to save config";
      setError(msg);
      throw e;
    }
  };

  return { config, loading, error, saveConfig, refetch: fetchConfig };
}
