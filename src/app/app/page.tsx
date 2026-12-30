"use client";

import { useState } from "react";
import Link from "next/link";
import { Sparkles, ExternalLink, ArrowRight, Send, CheckCircle2, Globe } from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { FormattedText } from "@/components/FormattedText";

interface BuiltWebsitePreview {
  headline?: string;
  subheadline?: string;
  ctaText?: string;
  highlights?: string[];
  faqs?: { q: string; a: string }[];
}

export default function AppOverviewPage() {
  const { data, activeClient, refresh } = useWorkspace();
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);
  const [reply, setReply] = useState("");
  const [livePageUrl, setLivePageUrl] = useState("");
  const [websitePreview, setWebsitePreview] = useState<BuiltWebsitePreview | null>(null);
  const [error, setError] = useState("");

  if (!data) return null;

  const clientLeads = data.leads.filter((l) => l.clientId === activeClient?.id);
  const clientAssets = data.assets.filter((a) => a.clientId === activeClient?.id);
  const totalRetainer = data.clients.reduce((s, c) => s + (c.retainerInr || 0), 0);

  const runAsk = async (promptText: string) => {
    if (!activeClient || !promptText.trim()) return;
    setAsking(true);
    setError("");
    setReply("");
    setLivePageUrl("");
    setWebsitePreview(null);
    try {
      const res = await fetch("/api/ai/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studio: "ask",
          clientId: activeClient.id,
          prompt: promptText,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        replyText?: string;
        builtWebsite?: boolean;
        liveUrl?: string;
        websiteData?: BuiltWebsitePreview;
        error?: string;
      };
      if (!res.ok) {
        setError(json.error || "Could not answer right now.");
      } else {
        if (json.builtWebsite && json.liveUrl) {
          setLivePageUrl(json.liveUrl);
          setWebsitePreview(json.websiteData || null);
        } else {
          setReply(json.replyText || "");
        }
        setQuestion("");
        await refresh();
      }
    } finally {
      setAsking(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            {activeClient ? activeClient.name : data.workspace.name}
          </h1>
          <p className="text-sm text-slate-500">
            {activeClient
              ? `${activeClient.trade} · ${activeClient.city} · Offer: ${activeClient.offer}`
              : "Create your first client workspace to begin."}
          </p>
        </div>

        {activeClient && (
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/p/${activeClient.publicSlug}`}
              prefetch={false}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-full border border-sky-300 bg-white px-4 py-2 text-xs font-bold text-sky-900 hover:bg-sky-50"
            >
              Hosted Landing Page <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <Link
              href={`/portal/${activeClient.portalToken}`}
              prefetch={false}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
            >
              Client Portal <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/app/studio"
              className="glossy-btn inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-extrabold text-white"
            >
              Open AI Studios <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <div className="rounded-3xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-bold text-slate-500">Client Leads Captured</p>
          <p className="mt-1 text-2xl sm:text-3xl font-black">{clientLeads.length}</p>
          <p className="text-xs text-emerald-600 font-semibold mt-1">
            Baseline: {activeClient?.baselineEnquiries || 0}/mo
          </p>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-bold text-slate-500">Deliverables Built</p>
          <p className="mt-1 text-2xl sm:text-3xl font-black">{clientAssets.length}</p>
          <p className="text-xs text-sky-700 font-semibold mt-1">Inside active client</p>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-bold text-slate-500">Agency Monthly Retainer</p>
          <p className="mt-1 text-2xl sm:text-3xl font-black">₹{totalRetainer.toLocaleString("en-IN")}</p>
          <p className="text-xs text-slate-500 mt-1">Across {data.clients.length} client(s)</p>
        </div>
        <div className="rounded-3xl border border-slate-800 bg-[#0f172a] p-5 text-white">
          <p className="text-xs font-bold text-sky-300">Available Credits</p>
          <p className="mt-1 text-2xl sm:text-3xl font-black">{data.workspace.creditBalance}</p>
          <p className="text-xs text-sky-200/75 mt-1">
            {data.dailyCreditsUsed} / {data.workspace.dailyCreditLimit} used today
          </p>
        </div>
      </div>

      {/* Ask DigitalMasW Box (Now Auto-Builds & Publishes Websites on Website/LP Prompts!) */}
      <div className="rounded-3xl border border-sky-200 bg-gradient-to-br from-sky-50 to-white p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-sky-600" />
            <h2 className="text-lg font-black">Ask DigitalMasW Strategist &amp; Builder</h2>
          </div>
          <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-sky-900">
            Cost: 2 credits (auto-refunded on error)
          </span>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runAsk(question);
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={`Ask anything—or type "build a landing page for ${activeClient?.name || "this client"}" to publish live!`}
            className="flex-1 rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sm outline-none focus:border-sky-600"
          />
          <button
            type="submit"
            disabled={asking || !activeClient}
            className="glossy-btn inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3 text-sm font-extrabold text-white disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            {asking ? "Building..." : "Ask AI (2 cr)"}
          </button>
        </form>

        {/* Quick 1-click actions */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={asking || !activeClient}
            onClick={() => runAsk(`Build a high-converting landing page for ${activeClient?.name} promoting ${activeClient?.offer}`)}
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
          >
            <Globe className="h-3.5 w-3.5" /> Build &amp; Publish Live Landing Page
          </button>
          <Link href="/app/meta-ads" className="rounded-full border border-sky-200 bg-white px-3.5 py-1.5 text-xs font-bold text-sky-900 hover:bg-sky-50">
            Automate Meta Ads →
          </Link>
          <Link href="/app/studio" className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50">
            All 10 AI Studios →
          </Link>
        </div>

        {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}

        {/* Live Published Website Result Card */}
        {livePageUrl && (
          <div className="rounded-2xl border border-emerald-300 bg-white p-5 space-y-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-emerald-800 font-black text-sm">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                Live Landing Page Built &amp; Published!
              </div>
              <Link
                href={livePageUrl}
                prefetch={false}
                target="_blank"
                className="glossy-green-btn inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-extrabold text-white"
              >
                Open Live Website ({livePageUrl}) <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
            {websitePreview && (
              <div className="space-y-2 border-t border-slate-100 pt-3">
                <h3 className="text-lg font-black text-slate-900">{websitePreview.headline}</h3>
                <p className="text-sm text-slate-600">{websitePreview.subheadline}</p>
                {websitePreview.highlights && (
                  <ul className="space-y-1 pt-1">
                    {websitePreview.highlights.map((h) => (
                      <li key={h} className="text-xs font-semibold text-slate-700">✓ {h}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        )}

        {/* Properly Formatted AI Strategy Reply */}
        {reply && (
          <div className="rounded-2xl border border-sky-200 bg-white p-5 shadow-xs">
            <FormattedText text={reply} />
          </div>
        )}
      </div>

      {/* Recent Deliverables */}
      <div className="space-y-3">
        <h2 className="text-lg font-black">Recent Client Deliverables</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {clientAssets.slice(0, 4).map((asset) => {
            let preview = asset.content;
            if (asset.studio === "website") {
              try {
                const parsed = JSON.parse(asset.content) as { headline?: string; subheadline?: string };
                preview = [parsed.headline, parsed.subheadline].filter(Boolean).join(" — ") || asset.title;
              } catch {
                preview = asset.title;
              }
            } else {
              preview = preview.replace(/[#*`]+/g, "");
            }
            return (
              <div key={asset.id} className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="rounded-full bg-sky-100 px-2.5 py-0.5 font-bold uppercase text-sky-900">
                    {asset.studio}
                  </span>
                  <span className="text-slate-400">{new Date(asset.createdAt).toLocaleDateString()}</span>
                </div>
                <p className="font-extrabold text-sm">{asset.title}</p>
                <p className="text-xs text-slate-600 line-clamp-3">{preview}</p>
                {asset.studio === "website" && activeClient && (
                  <Link
                    href={`/p/${activeClient.publicSlug}`}
                    prefetch={false}
                    target="_blank"
                    className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline"
                  >
                    Open Live Website <ExternalLink className="h-3 w-3" />
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
