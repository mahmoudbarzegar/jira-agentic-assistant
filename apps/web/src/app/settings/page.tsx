"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import {
  Loader2,
  CheckCircle2,
  AlertCircle,
  Save,
  Target,
  Code,
  Calendar,
  ShieldCheck,
  Layers,
  RotateCcw,
} from "lucide-react";

const ROLES = [
  { id: "product-owner", label: "Product Owner", icon: Target },
  { id: "developer", label: "Developer", icon: Code },
  { id: "project-manager", label: "Project Manager", icon: Calendar },
  { id: "qa-engineer", label: "QA Engineer", icon: ShieldCheck },
  { id: "tech-lead", label: "Tech Lead", icon: Layers },
  { id: "scrum-master", label: "Scrum Master", icon: RotateCcw },
];

export default function SettingsPage() {
  const [config, setConfig] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Editable state
  const [jira, setJira] = useState<Record<string, string>>({});
  const [llm, setLlm] = useState<Record<string, unknown>>({});
  const [role, setRole] = useState("product-owner");
  const [writeMode, setWriteMode] = useState(false);
  const [scheduler, setScheduler] = useState<Record<string, unknown>>({});

  useEffect(() => {
    async function load() {
      try {
        const data = (await api.getConfig()) as Record<string, unknown>;
        setConfig(data);
        setJira(data.jira as Record<string, string>);
        setLlm(data.llm as Record<string, unknown>);
        setRole(data.role as string);
        setWriteMode(data.writeMode === "write-to-jira");
        setScheduler(data.scheduler as Record<string, unknown>);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setStatus(null);
    try {
      await api.saveConfig({
        jira,
        llm,
        role,
        writeMode: writeMode ? "write-to-jira" : "read-only",
        scheduler,
        setupCompleted: true,
      });
      setStatus({ type: "success", message: "Settings saved successfully" });
    } catch (e) {
      setStatus({
        type: "error",
        message: e instanceof Error ? e.message : "Failed to save",
      });
    } finally {
      setSaving(false);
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
        title="Settings"
        description="Configure your Jira Agentic Assistant"
        actions={
          <Button onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Settings
          </Button>
        }
      />

      {status && (
        <div
          className={cn(
            "mx-6 mt-4 flex items-center gap-2 rounded-md p-3 text-sm",
            status.type === "success"
              ? "bg-green-50 text-green-700"
              : "bg-red-50 text-red-700"
          )}
        >
          {status.type === "success" ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <AlertCircle className="h-4 w-4" />
          )}
          {status.message}
        </div>
      )}

      <div className="p-6">
        <Tabs defaultValue="jira">
          <TabsList>
            <TabsTrigger value="jira">Jira</TabsTrigger>
            <TabsTrigger value="llm">LLM</TabsTrigger>
            <TabsTrigger value="role">Role</TabsTrigger>
            <TabsTrigger value="scheduling">Scheduling</TabsTrigger>
          </TabsList>

          <TabsContent value="jira" className="space-y-4 mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Jira Connection</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Host URL</Label>
                  <Input
                    value={jira.host || ""}
                    onChange={(e) => setJira({ ...jira, host: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input
                    value={jira.email || ""}
                    onChange={(e) => setJira({ ...jira, email: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>API Token</Label>
                  <Input
                    type="password"
                    value={jira.apiToken || ""}
                    onChange={(e) =>
                      setJira({ ...jira, apiToken: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Project Key</Label>
                  <Input
                    value={jira.projectKey || ""}
                    onChange={(e) =>
                      setJira({ ...jira, projectKey: e.target.value.toUpperCase() })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Custom JQL Filter (optional)</Label>
                  <Input
                    value={jira.jqlFilter || ""}
                    onChange={(e) =>
                      setJira({ ...jira, jqlFilter: e.target.value })
                    }
                    placeholder="project = PROJ AND status != Done"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Write Mode</CardTitle>
                <CardDescription>
                  Control whether the assistant can modify Jira issues
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Write to Jira</p>
                    <p className="text-sm text-muted-foreground">
                      Post triage comments and update labels
                    </p>
                  </div>
                  <Switch checked={writeMode} onCheckedChange={setWriteMode} />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="llm" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>LLM Provider</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Provider</Label>
                  <Select
                    value={llm.provider as string}
                    onValueChange={(v) => setLlm({ ...llm, provider: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="openai">OpenAI</SelectItem>
                      <SelectItem value="ollama">Ollama</SelectItem>
                      <SelectItem value="openai-compatible">OpenAI-Compatible</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {(llm.provider === "openai" || llm.provider === "openai-compatible") && (
                  <div className="space-y-2">
                    <Label>API Key</Label>
                    <Input
                      type="password"
                      value={llm.apiKey as string || ""}
                      onChange={(e) => setLlm({ ...llm, apiKey: e.target.value })}
                    />
                  </div>
                )}
                {(llm.provider === "ollama" || llm.provider === "openai-compatible") && (
                  <div className="space-y-2">
                    <Label>Base URL</Label>
                    <Input
                      value={llm.baseUrl as string || ""}
                      onChange={(e) => setLlm({ ...llm, baseUrl: e.target.value })}
                    />
                  </div>
                )}
                <div className="space-y-2">
                  <Label>Model</Label>
                  <Input
                    value={llm.model as string || ""}
                    onChange={(e) => setLlm({ ...llm, model: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Temperature: {(llm.temperature as number || 0).toFixed(1)}</Label>
                  <Slider
                    value={[llm.temperature as number || 0.3]}
                    onValueChange={([v]) => setLlm({ ...llm, temperature: v })}
                    min={0}
                    max={2}
                    step={0.1}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="role" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Your Role</CardTitle>
                <CardDescription>
                  Customizes AI analysis perspective
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-3">
                  {ROLES.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => setRole(r.id)}
                      className={cn(
                        "flex items-center gap-2 rounded-lg border p-3 text-left transition-colors",
                        role === r.id
                          ? "border-primary bg-primary/5"
                          : "hover:bg-muted/50"
                      )}
                    >
                      <r.icon className="h-4 w-4" />
                      <span className="text-sm font-medium">{r.label}</span>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="scheduling" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Scheduling</CardTitle>
                <CardDescription>
                  Configure automatic triage and report generation
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between rounded-lg border p-4">
                  <div>
                    <p className="font-medium">Auto Triage</p>
                    <p className="text-sm text-muted-foreground">
                      Automatically triage new issues on a schedule
                    </p>
                  </div>
                  <Switch
                    checked={scheduler.triageEnabled as boolean}
                    onCheckedChange={(v) =>
                      setScheduler({ ...scheduler, triageEnabled: v })
                    }
                  />
                </div>
                {Boolean(scheduler.triageEnabled) && (
                  <div className="space-y-2 ml-4">
                    <Label>Cron Expression</Label>
                    <Input
                      value={scheduler.triageCron as string || ""}
                      onChange={(e) =>
                        setScheduler({ ...scheduler, triageCron: e.target.value })
                      }
                      placeholder="0 */4 * * *"
                    />
                    <p className="text-xs text-muted-foreground">
                      Default: every 4 hours (0 */4 * * *)
                    </p>
                  </div>
                )}

                <div className="flex items-center justify-between rounded-lg border p-4">
                  <div>
                    <p className="font-medium">Auto Report</p>
                    <p className="text-sm text-muted-foreground">
                      Automatically generate weekly reports
                    </p>
                  </div>
                  <Switch
                    checked={scheduler.reportEnabled as boolean}
                    onCheckedChange={(v) =>
                      setScheduler({ ...scheduler, reportEnabled: v })
                    }
                  />
                </div>
                {Boolean(scheduler.reportEnabled) && (
                  <div className="space-y-2 ml-4">
                    <Label>Cron Expression</Label>
                    <Input
                      value={scheduler.reportCron as string || ""}
                      onChange={(e) =>
                        setScheduler({ ...scheduler, reportCron: e.target.value })
                      }
                      placeholder="0 9 * * 1"
                    />
                    <p className="text-xs text-muted-foreground">
                      Default: Monday 9am (0 9 * * 1)
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
