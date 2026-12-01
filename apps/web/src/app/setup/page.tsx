"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import {
  CheckCircle2,
  Loader2,
  AlertCircle,
  Target,
  Code,
  Calendar,
  ShieldCheck,
  Layers,
  RotateCcw,
} from "lucide-react";

const ROLES = [
  { id: "product-owner", label: "Product Owner", description: "Business value, user impact, backlog prioritization", icon: Target },
  { id: "developer", label: "Software Developer", description: "Technical root cause, implementation complexity, tech debt", icon: Code },
  { id: "project-manager", label: "Project Manager", description: "Timelines, resource allocation, risks, dependencies", icon: Calendar },
  { id: "qa-engineer", label: "QA Engineer", description: "Test cases, regression risk, quality patterns", icon: ShieldCheck },
  { id: "tech-lead", label: "Tech Lead", description: "Architecture impact, design decisions, code review", icon: Layers },
  { id: "scrum-master", label: "Scrum Master", description: "Workflow bottlenecks, sprint planning, sizing", icon: RotateCcw },
];

const STEPS = ["Jira Connection", "LLM Provider", "Role Selection", "Write Mode"];

export default function SetupPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);

  // Jira config
  const [jiraHost, setJiraHost] = useState("");
  const [jiraUsername, setJiraUsername] = useState("");
  const [jiraPassword, setJiraPassword] = useState("");
  const [jiraProject, setJiraProject] = useState("");
  const [jiraStatus, setJiraStatus] = useState<{ success?: boolean; message?: string } | null>(null);
  const [jiraTesting, setJiraTesting] = useState(false);

  // LLM config
  const [llmProvider, setLlmProvider] = useState("openai");
  const [llmApiKey, setLlmApiKey] = useState("");
  const [llmBaseUrl, setLlmBaseUrl] = useState("http://localhost:11434");
  const [llmModel, setLlmModel] = useState("gpt-4o-mini");
  const [llmTemp, setLlmTemp] = useState(0.3);
  const [llmStatus, setLlmStatus] = useState<{ success?: boolean; message?: string } | null>(null);
  const [llmTesting, setLlmTesting] = useState(false);

  // Role
  const [role, setRole] = useState("product-owner");

  // Write mode
  const [writeMode, setWriteMode] = useState(false);

  const testJira = async () => {
    setJiraTesting(true);
    setJiraStatus(null);
    try {
      const result = await api.testJiraConnection({
        host: jiraHost,
        username: jiraUsername,
        password: jiraPassword,
        projectKey: jiraProject,
      });
      setJiraStatus(result);
    } catch (e) {
      setJiraStatus({ success: false, message: e instanceof Error ? e.message : "Test failed" });
    } finally {
      setJiraTesting(false);
    }
  };

  const testLlm = async () => {
    setLlmTesting(true);
    setLlmStatus(null);
    try {
      const result = await api.testLlmConnection({
        provider: llmProvider,
        apiKey: llmApiKey || undefined,
        baseUrl: llmProvider !== "openai" ? llmBaseUrl : undefined,
        model: llmModel,
        temperature: llmTemp,
      });
      setLlmStatus(result);
    } catch (e) {
      setLlmStatus({ success: false, message: e instanceof Error ? e.message : "Test failed" });
    } finally {
      setLlmTesting(false);
    }
  };

  const handleComplete = async () => {
    setSaving(true);
    try {
      await api.saveConfig({
        jira: {
          host: jiraHost,
          username: jiraUsername,
          password: jiraPassword,
          projectKey: jiraProject,
        },
        llm: {
          provider: llmProvider,
          apiKey: llmApiKey || undefined,
          baseUrl: llmProvider !== "openai" ? llmBaseUrl : undefined,
          model: llmModel,
          temperature: llmTemp,
        },
        role,
        writeMode: writeMode ? "write-to-jira" : "read-only",
        scheduler: {
          triageEnabled: false,
          triageCron: "0 */4 * * *",
          reportEnabled: false,
          reportCron: "0 9 * * 1",
        },
        setupCompleted: true,
      });
      router.push("/");
    } catch (e) {
      console.error("Setup failed:", e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-2xl space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold">Setup Wizard</h1>
          <p className="mt-2 text-muted-foreground">
            Configure your Jira Agentic Assistant
          </p>
        </div>

        {/* Step indicators */}
        <div className="flex justify-center gap-2">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium",
                  i === step
                    ? "bg-primary text-primary-foreground"
                    : i < step
                      ? "bg-primary/20 text-primary"
                      : "bg-muted text-muted-foreground"
                )}
              >
                {i < step ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
              </div>
              {i < STEPS.length - 1 && (
                <div
                  className={cn(
                    "h-0.5 w-8",
                    i < step ? "bg-primary" : "bg-muted"
                  )}
                />
              )}
            </div>
          ))}
        </div>

        {/* Step 1: Jira */}
        {step === 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Jira Connection</CardTitle>
              <CardDescription>
                Connect to your Jira Data Center or Server instance using your username and password.
                <a
                  href="https://id.atlassian.com/manage-profile/security/api-tokens"
                  target="_blank"
                  rel="noreferrer"
                  className="underline text-primary"
                >
                  Personal Access Token
                </a>
                .
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="jira-host">Jira Host URL</Label>
                <Input
                  id="jira-host"
                  placeholder="https://your-domain.atlassian.net"
                  value={jiraHost}
                  onChange={(e) => setJiraHost(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="jira-username">Username</Label>
                <Input
                  id="jira-username"
                  type="text"
                  placeholder="Your Jira username"
                  value={jiraUsername}
                  onChange={(e) => setJiraUsername(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="jira-password">Password</Label>
                <Input
                  id="jira-password"
                  type="password"
                  placeholder="Your Jira password"
                  value={jiraPassword}
                  onChange={(e) => setJiraPassword(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="jira-project">Project Key</Label>
                <Input
                  id="jira-project"
                  placeholder="PROJ"
                  value={jiraProject}
                  onChange={(e) => setJiraProject(e.target.value.toUpperCase())}
                />
              </div>

              {jiraStatus && (
                <div
                  className={cn(
                    "flex items-center gap-2 rounded-md p-3 text-sm",
                    jiraStatus.success
                      ? "bg-green-50 text-green-700"
                      : "bg-red-50 text-red-700"
                  )}
                >
                  {jiraStatus.success ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <AlertCircle className="h-4 w-4" />
                  )}
                  {jiraStatus.message}
                </div>
              )}

              <div className="flex justify-between">
                <Button variant="outline" onClick={testJira} disabled={jiraTesting}>
                  {jiraTesting && <Loader2 className="h-4 w-4 animate-spin" />}
                  Test Connection
                </Button>
                <Button onClick={() => setStep(1)}>Next</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 2: LLM */}
        {step === 1 && (
          <Card>
            <CardHeader>
              <CardTitle>LLM Provider</CardTitle>
              <CardDescription>
                Configure the AI model for issue triage and report generation.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Provider</Label>
                <Select value={llmProvider} onValueChange={setLlmProvider}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="openai">OpenAI</SelectItem>
                    <SelectItem value="ollama">Ollama (Local)</SelectItem>
                    <SelectItem value="openai-compatible">OpenAI-Compatible</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {(llmProvider === "openai" || llmProvider === "openai-compatible") && (
                <div className="space-y-2">
                  <Label htmlFor="llm-key">API Key</Label>
                  <Input
                    id="llm-key"
                    type="password"
                    placeholder={llmProvider === "openai" ? "sk-..." : "API key (optional)"}
                    value={llmApiKey}
                    onChange={(e) => setLlmApiKey(e.target.value)}
                  />
                </div>
              )}

              {(llmProvider === "ollama" || llmProvider === "openai-compatible") && (
                <div className="space-y-2">
                  <Label htmlFor="llm-url">Base URL</Label>
                  <Input
                    id="llm-url"
                    placeholder="http://localhost:11434"
                    value={llmBaseUrl}
                    onChange={(e) => setLlmBaseUrl(e.target.value)}
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="llm-model">Model</Label>
                <Input
                  id="llm-model"
                  placeholder="gpt-4o-mini"
                  value={llmModel}
                  onChange={(e) => setLlmModel(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>Temperature: {llmTemp.toFixed(1)}</Label>
                <Slider
                  value={[llmTemp]}
                  onValueChange={([v]) => setLlmTemp(v)}
                  min={0}
                  max={2}
                  step={0.1}
                />
              </div>

              {llmStatus && (
                <div
                  className={cn(
                    "flex items-center gap-2 rounded-md p-3 text-sm",
                    llmStatus.success
                      ? "bg-green-50 text-green-700"
                      : "bg-red-50 text-red-700"
                  )}
                >
                  {llmStatus.success ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <AlertCircle className="h-4 w-4" />
                  )}
                  {llmStatus.message}
                </div>
              )}

              <div className="flex justify-between">
                <div className="flex gap-2">
                  <Button variant="ghost" onClick={() => setStep(0)}>
                    Back
                  </Button>
                  <Button variant="outline" onClick={testLlm} disabled={llmTesting}>
                    {llmTesting && <Loader2 className="h-4 w-4 animate-spin" />}
                    Test Connection
                  </Button>
                </div>
                <Button onClick={() => setStep(2)}>Next</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Role */}
        {step === 2 && (
          <Card>
            <CardHeader>
              <CardTitle>Your Role</CardTitle>
              <CardDescription>
                Select your role to customize AI analysis and recommendations.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {ROLES.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => setRole(r.id)}
                    className={cn(
                      "flex flex-col items-start gap-2 rounded-lg border p-4 text-left transition-colors",
                      role === r.id
                        ? "border-primary bg-primary/5"
                        : "hover:bg-muted/50"
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <r.icon className="h-4 w-4" />
                      <span className="text-sm font-medium">{r.label}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {r.description}
                    </span>
                  </button>
                ))}
              </div>
              <div className="flex justify-between">
                <Button variant="ghost" onClick={() => setStep(1)}>
                  Back
                </Button>
                <Button onClick={() => setStep(3)}>Next</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 4: Write Mode */}
        {step === 3 && (
          <Card>
            <CardHeader>
              <CardTitle>Write Mode</CardTitle>
              <CardDescription>
                Choose whether the assistant can write back to Jira.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-1">
                  <p className="font-medium">Write to Jira</p>
                  <p className="text-sm text-muted-foreground">
                    {writeMode
                      ? "The assistant will post triage comments and update labels on Jira issues."
                      : "Read-only mode. The assistant will only analyze issues locally without modifying Jira."}
                  </p>
                </div>
                <Switch
                  checked={writeMode}
                  onCheckedChange={setWriteMode}
                />
              </div>
              <Badge variant={writeMode ? "default" : "secondary"}>
                {writeMode ? "Write to Jira" : "Read Only"}
              </Badge>
              <div className="flex justify-between">
                <Button variant="ghost" onClick={() => setStep(2)}>
                  Back
                </Button>
                <Button onClick={handleComplete} disabled={saving}>
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  Complete Setup
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
