"use client";

import { useState } from "react";
import { Workflow, Zap } from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";

export default function WorkflowsPage() {
  const { data, activeClient, refresh } = useWorkspace();
  const [name, setName] = useState("");
  const [channel, setChannel] = useState<"whatsapp_draft" | "email" | "webhook">("webhook");
  const [webhookUrl, setWebhookUrl] = useState("");
  const [prompt, setPrompt] = useState("");

  if (!data || !activeClient) return null;

  const clientWorkflows = data.workflows.filter((w) => w.clientId === activeClient.id);

  const createWorkflow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await fetch("/api/workspace", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create_workflow",
        clientId: activeClient.id,
        name,
        channel,
        webhookUrl,
        templatePrompt: prompt,
      }),
    });
    setName("");
    setWebhookUrl("");
    setPrompt("");
    await refresh();
  };

  const toggleWorkflow = async (workflowId: string) => {
    await fetch("/api/workspace", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "toggle_workflow", workflowId }),
    });
    await refresh();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black">Automation Workflows</h1>
        <p className="text-sm text-slate-500">
          Connect new leads on <strong>{activeClient.name}</strong>&apos;s landing page to AI WhatsApp drafts, emails, or external Make/n8n/Zapier webhooks.
        </p>
      </div>

      <form onSubmit={createWorkflow} className="rounded-3xl border border-purple-200 bg-white p-6 space-y-4">
        <h2 className="text-lg font-black">Create Lead Automation Rule</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Workflow Name (e.g., Push Leads to n8n + WhatsApp)" className="rounded-xl border border-purple-200 px-4 py-2.5 text-sm" required />
          <select value={channel} onChange={(e) => setChannel(e.target.value as "whatsapp_draft" | "email" | "webhook")} className="rounded-xl border border-purple-200 px-4 py-2.5 text-sm">
            <option value="whatsapp_draft">AI WhatsApp Draft Queue</option>
            <option value="webhook">Custom Webhook URL (Make / n8n / Cloud API)</option>
            <option value="email">Email Alert Draft</option>
          </select>
        </div>
        {channel === "webhook" && (
          <input value={webhookUrl} onChange={(e) => setWebhookUrl(e.target.value)} placeholder="https://hook.eu2.make.com/..." className="w-full rounded-xl border border-purple-200 px-4 py-2.5 text-sm" />
        )}
        <textarea rows={2} value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="AI follow-up instruction when triggered..." className="w-full rounded-xl border border-purple-200 p-3 text-sm" />
        <button type="submit" className="glossy-btn rounded-full px-6 py-2.5 text-xs font-extrabold text-white">
          + Save Automation Workflow
        </button>
      </form>

      <div className="space-y-3">
        {clientWorkflows.map((wf) => (
          <div key={wf.id} className="rounded-2xl border border-purple-200 bg-white p-5 flex items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Workflow className="h-4 w-4 text-purple-600" />
                <h3 className="font-extrabold text-sm">{wf.name}</h3>
                <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-purple-800">
                  {wf.channel}
                </span>
              </div>
              {wf.webhookUrl && <p className="text-xs font-mono text-slate-500">{wf.webhookUrl}</p>}
              {wf.templatePrompt && <p className="text-xs text-slate-600">{wf.templatePrompt}</p>}
            </div>

            <button
              type="button"
              onClick={() => toggleWorkflow(wf.id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold ${
                wf.enabled ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-500"
              }`}
            >
              <Zap className="h-3.5 w-3.5" /> {wf.enabled ? "Active" : "Paused"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
