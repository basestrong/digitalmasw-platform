"use client";

import { useCallback, useEffect, useState } from "react";
import { Megaphone, ShieldCheck, Sparkles, Play, Pause, RefreshCw, Link2 } from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";
import type { MetaCampaignRecord } from "@/lib/store";

interface MetaConfigView {
  adAccountId: string;
  pageId: string;
  hasToken: boolean;
  tokenPreview: string;
  dailyBudgetInr: number;
  autoPauseCplInr: number;
  autopilotEnabled: boolean;
}

export default function MetaAdsPage() {
  const { data, activeClient, refresh } = useWorkspace();
  const [config, setConfig] = useState<MetaConfigView | null>(null);
  const [campaigns, setCampaigns] = useState<MetaCampaignRecord[]>([]);
  const [adAccountId, setAdAccountId] = useState("");
  const [pageId, setPageId] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [dailyBudget, setDailyBudget] = useState("1000");
  const [maxCpl, setMaxCpl] = useState("250");
  const [autopilot, setAutopilot] = useState(true);
  const [brief, setBrief] = useState("");
  const [objective, setObjective] = useState("OUTCOME_LEADS");
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const loadMeta = useCallback(async () => {
    if (!activeClient) return;
    const res = await fetch(`/api/meta?clientId=${encodeURIComponent(activeClient.id)}`, {
      cache: "no-store",
    });
    if (!res.ok) return;
    const json = (await res.json()) as { config: MetaConfigView | null; campaigns: MetaCampaignRecord[] };
    setConfig(json.config);
    setCampaigns(json.campaigns || []);
    if (json.config) {
      setAdAccountId(json.config.adAccountId || "");
      setPageId(json.config.pageId || "");
      setDailyBudget(String(json.config.dailyBudgetInr || 1000));
      setMaxCpl(String(json.config.autoPauseCplInr || 250));
      setAutopilot(json.config.autopilotEnabled);
    }
  }, [activeClient]);

  useEffect(() => {
    loadMeta();
  }, [loadMeta]);

  if (!data || !activeClient) return null;

  const callMeta = async (payload: Record<string, unknown>, label: string) => {
    setBusy(label);
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/meta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId: activeClient.id, ...payload }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setError(json.error || "Meta action failed.");
      } else {
        setNotice(`${label} completed.`);
        if (payload.action === "save_config") setAccessToken("");
        if (payload.action === "generate_campaign") setBrief("");
        await loadMeta();
        await refresh();
      }
    } finally {
      setBusy("");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-sky-900">
            <Megaphone className="h-3.5 w-3.5" /> Meta Marketing API v21.0 + AI Autopilot
          </span>
          <h1 className="mt-2 text-2xl sm:text-3xl font-black">Meta Ads AI Automation</h1>
          <p className="text-sm text-slate-500">
            Client: <strong>{activeClient.name}</strong> · Generates ad campaigns, auto-pauses high-CPL ads, and publishes live to Meta or Sandbox.
          </p>
        </div>
        <span className={`w-fit rounded-full px-3 py-1 text-xs font-bold ${config?.hasToken ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
          {config?.hasToken ? "Live Meta API Connected" : "Sandbox Mode (Connect Meta anytime)"}
        </span>
      </div>

      {error && <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">{error}</div>}
      {notice && <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">{notice}</div>}

      {/* 1. Connection & Guardrail Settings */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          callMeta(
            {
              action: "save_config",
              adAccountId,
              pageId,
              accessToken,
              dailyBudgetInr: Number(dailyBudget),
              autoPauseCplInr: Number(maxCpl),
              autopilotEnabled: autopilot,
            },
            "Saved Meta settings"
          );
        }}
        className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4 shadow-xs"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-black flex items-center gap-2">
            <Link2 className="h-4 w-4 text-sky-600" /> Meta Account &amp; Autopilot Guardrails
          </h2>
          {config?.tokenPreview && <span className="text-[11px] font-mono text-slate-500">Token: {config.tokenPreview}</span>}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <input value={adAccountId} onChange={(e) => setAdAccountId(e.target.value)} placeholder="Ad Account ID (digits)" className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
          <input value={pageId} onChange={(e) => setPageId(e.target.value)} placeholder="Facebook Page ID" className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
          <input type="password" value={accessToken} onChange={(e) => setAccessToken(e.target.value)} placeholder={config?.hasToken ? "Update Access Token" : "Meta System User Token"} className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
          <input type="number" min={100} value={dailyBudget} onChange={(e) => setDailyBudget(e.target.value)} placeholder="Daily Budget ₹" className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
          <input type="number" min={20} value={maxCpl} onChange={(e) => setMaxCpl(e.target.value)} placeholder="Auto-Pause Max CPL ₹" className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
            <input type="checkbox" checked={autopilot} onChange={(e) => setAutopilot(e.target.checked)} className="accent-sky-600 h-4 w-4" />
            <ShieldCheck className="h-4 w-4 text-emerald-600" /> Auto-pause campaigns when CPL exceeds ₹{maxCpl}
          </label>
          <button type="submit" disabled={Boolean(busy)} className="rounded-full bg-slate-900 px-5 py-2 text-xs font-extrabold text-white hover:bg-slate-800 disabled:opacity-60">
            Save Guardrails
          </button>
        </div>
      </form>

      {/* 2. AI Campaign Builder */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          callMeta(
            {
              action: "generate_campaign",
              brief: brief || activeClient.offer,
              objective,
              dailyBudgetInr: Number(dailyBudget),
              autoPauseCplInr: Number(maxCpl),
            },
            "AI campaign created"
          );
        }}
        className="rounded-3xl border border-sky-200 bg-gradient-to-br from-sky-50 to-white p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-black flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-sky-600" /> Build Automated Meta Campaign with AI
          </h2>
          <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-sky-900">Cost: 6 credits (auto-refunded on error)</span>
        </div>

        <div className="grid gap-3 sm:grid-cols-4">
          <input
            value={brief}
            onChange={(e) => setBrief(e.target.value)}
            placeholder={`Offer brief (defaults to: ${activeClient.offer})`}
            className="sm:col-span-2 rounded-xl border border-sky-200 bg-white px-4 py-2.5 text-sm"
          />
          <select value={objective} onChange={(e) => setObjective(e.target.value)} className="rounded-xl border border-sky-200 bg-white px-3 py-2.5 text-sm">
            <option value="OUTCOME_LEADS">Leads (Instant / Landing Page)</option>
            <option value="OUTCOME_ENGAGEMENT">WhatsApp / Messages</option>
            <option value="OUTCOME_TRAFFIC">Website Traffic</option>
            <option value="OUTCOME_SALES">Sales / Bookings</option>
          </select>
          <button type="submit" disabled={Boolean(busy)} className="glossy-btn rounded-xl py-2.5 text-xs font-extrabold text-white disabled:opacity-60">
            {busy === "AI campaign created" ? "Building..." : "Generate Campaign (6 cr)"}
          </button>
        </div>
      </form>

      {/* 3. Campaigns & Autopilot Controls */}
      <div className="space-y-4">
        <h2 className="text-lg font-black">Campaigns ({campaigns.length})</h2>
        {campaigns.length === 0 ? (
          <p className="text-sm text-slate-500">No Meta campaigns yet for {activeClient.name}. Generate your first campaign above.</p>
        ) : (
          campaigns.map((c) => (
            <div key={c.id} className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4 shadow-xs">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-black text-base">{c.name}</h3>
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${c.status === "active" ? "bg-emerald-100 text-emerald-800" : c.status === "paused" ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-700"}`}>
                      {c.status}
                    </span>
                    <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-sky-800">
                      {c.mode}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Budget: ₹{c.dailyBudgetInr}/day · Auto-Pause Cap: ₹{c.targetCplInr} CPL · {c.objective}
                  </p>
                  <p className="text-xs text-slate-700">{c.audienceSummary}</p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {c.status === "draft" && (
                    <button type="button" disabled={Boolean(busy)} onClick={() => callMeta({ action: "publish_campaign", campaignId: c.id }, "Published campaign")} className="glossy-btn rounded-full px-4 py-2 text-xs font-bold text-white">
                      {config?.hasToken ? "Publish to Meta (Paused)" : "Launch Sandbox"}
                    </button>
                  )}
                  {c.status !== "draft" && (
                    <button
                      type="button"
                      disabled={Boolean(busy)}
                      onClick={() =>
                        callMeta({ action: "toggle_status", campaignId: c.id, status: c.status === "active" ? "paused" : "active" }, "Updated status")
                      }
                      className="inline-flex items-center gap-1 rounded-full border border-slate-300 px-4 py-2 text-xs font-bold"
                    >
                      {c.status === "active" ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                      {c.status === "active" ? "Pause" : "Resume"}
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={Boolean(busy)}
                    onClick={() => callMeta({ action: "sync_and_autopilot", campaignId: c.id }, "Autopilot synced")}
                    className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-4 py-2 text-xs font-bold text-white"
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Sync &amp; Run Autopilot
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-center">
                <div className="rounded-xl bg-slate-50 p-2.5"><p className="text-[10px] text-slate-500">Spend</p><p className="text-sm font-black">₹{c.metrics.spendInr}</p></div>
                <div className="rounded-xl bg-slate-50 p-2.5"><p className="text-[10px] text-slate-500">Impressions</p><p className="text-sm font-black">{c.metrics.impressions}</p></div>
                <div className="rounded-xl bg-slate-50 p-2.5"><p className="text-[10px] text-slate-500">Clicks</p><p className="text-sm font-black">{c.metrics.clicks}</p></div>
                <div className="rounded-xl bg-slate-50 p-2.5"><p className="text-[10px] text-slate-500">Leads</p><p className="text-sm font-black text-emerald-600">{c.metrics.leads}</p></div>
                <div className="rounded-xl bg-sky-50 p-2.5 col-span-2 sm:col-span-1"><p className="text-[10px] text-sky-700">CPL</p><p className="text-sm font-black text-sky-900">₹{c.metrics.cplInr}</p></div>
              </div>

              <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 px-4 py-2.5 text-xs font-semibold text-emerald-900">
                {c.lastAutopilotNote}
              </div>

              {c.adVariations.length > 0 && (
                <div className="grid gap-3 md:grid-cols-3">
                  {c.adVariations.map((ad, idx) => (
                    <div key={idx} className="rounded-2xl border border-slate-200 p-3.5 text-xs space-y-1.5">
                      <p className="font-black text-sky-700">Ad #{idx + 1}: {ad.headline}</p>
                      <p className="font-semibold text-slate-900">{ad.hook}</p>
                      <p className="text-slate-600">{ad.primaryText}</p>
                      <p className="text-[10px] text-slate-400">CTA: {ad.cta}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
