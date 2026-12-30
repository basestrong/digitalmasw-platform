"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { TRADES } from "@/lib/catalog";

export default function ClientsPage() {
  const { data, activeClient, setActiveClientId, refresh } = useWorkspace();
  const [name, setName] = useState("");
  const [trade, setTrade] = useState(TRADES[0].name);
  const [city, setCity] = useState("");
  const [offer, setOffer] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [baselineEnquiries, setBaselineEnquiries] = useState("10");
  const [retainerInr, setRetainerInr] = useState("30000");

  // Brand Brain editor for active client
  const [editOffer, setEditOffer] = useState(activeClient?.offer || "");
  const [editTone, setEditTone] = useState(activeClient?.brandTone || "");
  const [editNotes, setEditNotes] = useState(activeClient?.brandNotes || "");
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    if (activeClient) {
      setEditOffer(activeClient.offer || "");
      setEditTone(activeClient.brandTone || "");
      setEditNotes(activeClient.brandNotes || "");
    }
  }, [activeClient?.id, activeClient?.offer, activeClient?.brandTone, activeClient?.brandNotes]);

  if (!data) return null;

  const createClient = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/workspace", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create_client",
        name,
        trade,
        city,
        offer,
        whatsappNumber,
        baselineEnquiries: Number(baselineEnquiries) || 0,
        retainerInr: Number(retainerInr) || 30000,
      }),
    });
    const json = (await res.json()) as { ok?: boolean; client?: { id: string } };
    if (json.ok && json.client) {
      setName("");
      setCity("");
      setOffer("");
      await refresh();
      setActiveClientId(json.client.id);
    }
  };

  const saveBrandBrain = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeClient) return;
    await fetch("/api/workspace", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_client",
        clientId: activeClient.id,
        offer: editOffer || activeClient.offer,
        brandTone: editTone || activeClient.brandTone,
        brandNotes: editNotes || activeClient.brandNotes,
      }),
    });
    await refresh();
    setSavedMsg("Brand Brain updated!");
    setTimeout(() => setSavedMsg(""), 2000);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black">Client Workspaces &amp; Brand Brain</h1>
        <p className="text-sm text-slate-500">Every client gets isolated assets, a hosted landing page, CRM pipeline, and read-only portal.</p>
      </div>

      {/* Create New Client */}
      <form onSubmit={createClient} className="rounded-3xl border border-purple-200 bg-white p-6 space-y-4">
        <h2 className="text-lg font-black">+ Add Client Workspace</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Business Name (e.g., Aria Homes)" className="rounded-xl border border-purple-200 px-3 py-2 text-sm" required />
          <select value={trade} onChange={(e) => setTrade(e.target.value)} className="rounded-xl border border-purple-200 px-3 py-2 text-sm">
            {TRADES.map((t) => (
              <option key={t.slug} value={t.name}>{t.name}</option>
            ))}
          </select>
          <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="City (e.g., Pune)" className="rounded-xl border border-purple-200 px-3 py-2 text-sm" />
          <input value={offer} onChange={(e) => setOffer(e.target.value)} placeholder="Main Offer (e.g., Free Site Visit)" className="rounded-xl border border-purple-200 px-3 py-2 text-sm sm:col-span-2" />
          <input value={whatsappNumber} onChange={(e) => setWhatsappNumber(e.target.value)} placeholder="Client WhatsApp (91...)" className="rounded-xl border border-purple-200 px-3 py-2 text-sm" />
          <input type="number" value={baselineEnquiries} onChange={(e) => setBaselineEnquiries(e.target.value)} placeholder="Starting Monthly Leads" className="rounded-xl border border-purple-200 px-3 py-2 text-sm" />
          <input type="number" value={retainerInr} onChange={(e) => setRetainerInr(e.target.value)} placeholder="Monthly Retainer ₹" className="rounded-xl border border-purple-200 px-3 py-2 text-sm" />
          <button type="submit" className="glossy-btn rounded-xl py-2 text-xs font-extrabold text-white">
            Create Client Workspace
          </button>
        </div>
      </form>

      {/* Active Client Brand Brain */}
      {activeClient && (
        <form onSubmit={saveBrandBrain} className="rounded-3xl border border-purple-200 bg-purple-50/50 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black">Brand Brain · {activeClient.name}</h2>
            {savedMsg && <span className="text-xs font-bold text-emerald-700">{savedMsg}</span>}
          </div>
          <input
            value={editOffer}
            onChange={(e) => setEditOffer(e.target.value)}
            placeholder={activeClient.offer}
            className="w-full rounded-xl border border-purple-200 bg-white px-4 py-2 text-sm"
          />
          <input
            value={editTone}
            onChange={(e) => setEditTone(e.target.value)}
            placeholder={activeClient.brandTone}
            className="w-full rounded-xl border border-purple-200 bg-white px-4 py-2 text-sm"
          />
          <textarea
            rows={2}
            value={editNotes}
            onChange={(e) => setEditNotes(e.target.value)}
            placeholder={activeClient.brandNotes || "Key differentiators, timings, FAQs..."}
            className="w-full rounded-xl border border-purple-200 bg-white p-3 text-sm"
          />
          <button type="submit" className="rounded-full bg-[#0f172a] px-5 py-2 text-xs font-bold text-white">
            Save Brand Brain
          </button>
        </form>
      )}

      {/* Client Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {data.clients.map((c) => (
          <div key={c.id} className="rounded-3xl border border-purple-200 bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-extrabold">{c.name}</h3>
                <p className="text-xs text-slate-500">{c.trade} · {c.city || "India"} · ₹{c.retainerInr.toLocaleString("en-IN")}/mo</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveClientId(c.id)}
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  activeClient?.id === c.id ? "bg-purple-600 text-white" : "bg-purple-50 text-purple-900"
                }`}
              >
                {activeClient?.id === c.id ? "Active" : "Switch"}
              </button>
            </div>
            <div className="flex flex-wrap gap-3 text-xs font-bold text-purple-700">
              <Link href={`/p/${c.publicSlug}`} prefetch={false} target="_blank" className="inline-flex items-center gap-1 hover:underline">
                Landing Page <ExternalLink className="h-3 w-3" />
              </Link>
              <Link href={`/portal/${c.portalToken}`} prefetch={false} target="_blank" className="inline-flex items-center gap-1 text-emerald-700 hover:underline">
                Client Portal <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
