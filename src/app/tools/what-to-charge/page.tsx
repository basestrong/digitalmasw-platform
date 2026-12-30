"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

function ChargeCalculatorInner() {
  const params = useSearchParams();
  const [service, setService] = useState(params.get("s") || "Full AI Marketing + Lead Automation");
  const [hours, setHours] = useState(Number(params.get("h")) || 20);
  const [cityTier, setCityTier] = useState(params.get("c") || "metro");
  const [exp, setExp] = useState(params.get("e") || "mid");
  const [copied, setCopied] = useState(false);

  const cityMult = cityTier === "metro" ? 1.35 : cityTier === "tier2" ? 1.05 : 0.85;
  const expMult = exp === "senior" ? 1.5 : exp === "mid" ? 1.15 : 0.85;
  const baseHourly = Math.round(900 * cityMult * expMult);

  const lowMonthly = Math.round((baseHourly * hours) / 500) * 500;
  const fairMonthly = Math.round((lowMonthly * 1.25) / 500) * 500;
  const strongMonthly = Math.round((lowMonthly * 1.5) / 500) * 500;

  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set("s", service);
    url.searchParams.set("h", String(hours));
    url.searchParams.set("c", cityTier);
    url.searchParams.set("e", exp);
    window.history.replaceState({}, "", url.toString());
  }, [service, hours, cityTier, exp]);

  const copyShareUrl = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadCard = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 960;
    canvas.height = 540;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#180b29";
    ctx.fillRect(0, 0, 960, 540);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 36px sans-serif";
    ctx.fillText(service.slice(0, 40), 56, 90);
    ctx.fillStyle = "#c4b5fd";
    ctx.font = "20px sans-serif";
    ctx.fillText(`${hours} hrs/month · ${cityTier.toUpperCase()} · ${exp.toUpperCase()}`, 56, 132);

    const cards = [
      { label: "LOW (Starter)", val: `₹${lowMonthly.toLocaleString("en-IN")}/mo`, x: 56, color: "#94a3b8" },
      { label: "FAIR (+25%)", val: `₹${fairMonthly.toLocaleString("en-IN")}/mo`, x: 350, color: "#a78bfa" },
      { label: "STRONG (+50%)", val: `₹${strongMonthly.toLocaleString("en-IN")}/mo`, x: 644, color: "#34d399" },
    ];
    cards.forEach((c) => {
      ctx.fillStyle = "rgba(255,255,255,0.08)";
      ctx.fillRect(c.x, 190, 260, 190);
      ctx.fillStyle = c.color;
      ctx.font = "bold 18px sans-serif";
      ctx.fillText(c.label, c.x + 24, 240);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 32px sans-serif";
      ctx.fillText(c.val, c.x + 24, 305);
    });
    ctx.fillStyle = "#a78bfa";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText("Made with DigitalMasW · digitalmasw.com/tools", 56, 480);

    const a = document.createElement("a");
    a.download = "digitalmasw-retainer-rate-card.png";
    a.href = canvas.toDataURL("image/png");
    a.click();
  };

  return (
    <main className="mx-auto max-w-4xl px-6 pt-32 pb-20 space-y-8">
      <div className="space-y-2">
        <Link href="/tools" className="text-xs font-bold text-purple-700 hover:underline">← All free tools</Link>
        <h1 className="text-3xl font-black">What should I charge?</h1>
        <p className="text-slate-600 text-sm">
          Calculate Low, Fair (+25%), and Strong (+50%) Indian rupee retainer rates based on hours, city size, and experience.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 rounded-3xl border border-purple-200 bg-purple-50/40 p-6">
        <div className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-700">Service Scope</label>
            <input
              value={service}
              onChange={(e) => setService(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-purple-200 bg-white px-4 py-2.5 text-sm font-medium"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700">Monthly Hours per Client ({hours} hrs)</label>
            <input
              type="range"
              min={5}
              max={60}
              value={hours}
              onChange={(e) => setHours(Number(e.target.value))}
              className="mt-2 w-full accent-purple-600"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700">Client City Size</label>
              <select
                value={cityTier}
                onChange={(e) => setCityTier(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-purple-200 bg-white px-3 py-2 text-sm"
              >
                <option value="metro">Metro / Tier 1</option>
                <option value="tier2">Tier 2 City</option>
                <option value="tier3">Tier 3 / Small Town</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700">Your Experience</label>
              <select
                value={exp}
                onChange={(e) => setExp(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-purple-200 bg-white px-3 py-2 text-sm"
              >
                <option value="starter">0–1 Year</option>
                <option value="mid">1–3 Years</option>
                <option value="senior">3+ Years</option>
              </select>
            </div>
          </div>
        </div>

        <div className="space-y-3 rounded-2xl bg-[#180b29] p-6 text-white">
          <p className="text-xs font-bold uppercase tracking-wider text-purple-300">
            Recommended Monthly Retainer
          </p>
          <div className="grid gap-3">
            <div className="rounded-xl bg-white/10 p-3 flex justify-between items-center">
              <span className="text-xs text-slate-300 font-bold">Low (Entry)</span>
              <span className="text-lg font-black">₹{lowMonthly.toLocaleString("en-IN")}/mo</span>
            </div>
            <div className="rounded-xl bg-purple-600/40 border border-purple-400 p-3 flex justify-between items-center">
              <span className="text-xs text-purple-200 font-bold">Fair (+25%)</span>
              <span className="text-xl font-black">₹{fairMonthly.toLocaleString("en-IN")}/mo</span>
            </div>
            <div className="rounded-xl bg-emerald-500/20 border border-emerald-400 p-3 flex justify-between items-center">
              <span className="text-xs text-emerald-300 font-bold">Strong (+50%)</span>
              <span className="text-xl font-black text-emerald-300">₹{strongMonthly.toLocaleString("en-IN")}/mo</span>
            </div>
          </div>
          <p className="text-[11px] text-purple-200/70 pt-1">
            Effective hourly anchor: ₹{baseHourly.toLocaleString("en-IN")}/hr · Made with DigitalMasW
          </p>
          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={copyShareUrl}
              className="flex-1 rounded-full bg-white/15 py-2 text-xs font-bold hover:bg-white/25"
            >
              {copied ? "Link copied!" : "Copy share URL"}
            </button>
            <button
              type="button"
              onClick={downloadCard}
              className="flex-1 rounded-full bg-white text-[#180b29] py-2 text-xs font-extrabold hover:bg-purple-100"
            >
              Download PNG card
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function WhatToChargePage() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <Suspense fallback={<div className="pt-32 text-center">Loading calculator...</div>}>
        <ChargeCalculatorInner />
      </Suspense>
      <Footer />
    </div>
  );
}
