"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  Image as ImageIcon,
  Film,
  UserCheck,
  Globe,
  PhoneCall,
  Workflow,
  Search,
  Presentation,
  ArrowRight,
  Calculator,
  Check,
  Play,
  X,
  GraduationCap,
} from "lucide-react";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import {
  CLIENT_ADDON,
  COMPETITOR_TOOLS,
  CurrencyCode,
  DEMO_STEPS,
  EXCHANGE_RATE,
  formatMoney,
  MADE_FILMS,
  PRICING_PLANS,
} from "@/lib/catalog";
import { playSfx } from "@/lib/sfx";

const STUDIO_CARDS = [
  { name: "AI images", desc: "Ad creatives, posters & social visuals.", icon: ImageIcon, soon: false },
  { name: "AI videos", desc: "Remotion reels & video ad storyboards.", icon: Film, soon: false },
  { name: "AI avatars", desc: "Spokesperson video scripts & presenter flows.", icon: UserCheck, soon: false },
  { name: "Websites", desc: "Live hosted landing pages + AI chat.", icon: Globe, soon: false },
  { name: "Voice agent tests", desc: "Talk to an AI receptionist in-browser.", icon: PhoneCall, soon: false },
  { name: "Meta Ads AI", desc: "AI campaigns, live Graph API & CPL autopilot.", icon: Workflow, soon: false },
  { name: "Research", desc: "Competitor scan, ICP & offer builder.", icon: Search, soon: false },
  { name: "Presentations", desc: "Client pitch decks in plain English.", icon: Presentation, soon: false },
];

const RETAINER_CLIENTS = [
  { name: "Smile Dental", city: "Bengaluru", amount: 30000 },
  { name: "Aria Homes", city: "Pune", amount: 30000 },
  { name: "Moss Skin", city: "Mumbai", amount: 30000 },
  { name: "North Coffee", city: "Delhi NCR", amount: 30000 },
  { name: "Core Fitness", city: "Hyderabad", amount: 30000 },
];

export function LandingSections() {
  const [currency, setCurrency] = useState<CurrencyCode>("INR");
  const [activeStep, setActiveStep] = useState(0);
  const [calcOpen, setCalcOpen] = useState(false);

  const [toolCosts, setToolCosts] = useState<Record<string, number>>(() =>
    Object.fromEntries(COMPETITOR_TOOLS.map((t) => [t.id, t.inrMonthly]))
  );
  const [extraMonthly, setExtraMonthly] = useState(0);

  const currentMonthlyTotalInr =
    Object.values(toolCosts).reduce((sum, n) => sum + (Number(n) || 0), 0) +
    (Number(extraMonthly) || 0);
  const agencyInr = 4999;
  const yearlySavingsInr = Math.max(0, (currentMonthlyTotalInr - agencyInr) * 12);

  const currentDemo = DEMO_STEPS[activeStep];

  return (
    <div id="top" className="min-h-screen bg-white text-[#0f172a]">
      <Navbar currency={currency} onCurrencyChange={setCurrency} />

      {/* 1. HERO */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#f0f9ff] via-[#f8fafc] to-white pt-32 pb-20">
        <div className="pointer-events-none absolute -top-32 right-0 h-96 w-96 rounded-full bg-purple-300/30 blur-3xl" />
        <div className="pointer-events-none absolute top-24 -left-20 h-72 w-72 rounded-full bg-cyan-300/25 blur-3xl" />

        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-purple-200 bg-white/80 px-3.5 py-1 text-xs font-bold text-purple-800 shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-purple-600" />
              <span>DigitalMasW Agency OS · 100 free credits to start</span>
            </div>

            <h1 className="text-4xl font-black tracking-tight text-[#0f172a] sm:text-6xl leading-[1.06]">
              Run an entire marketing agency.{" "}
              <span className="bg-gradient-to-r from-purple-600 to-fuchsia-600 bg-clip-text text-transparent">
                All by yourself.
              </span>
            </h1>

            <p className="max-w-xl text-lg text-slate-600 leading-relaxed">
              Just tell DigitalMasW what your client needs. It does the research, makes the ads,
              publishes the web page, captures leads, and drafts every follow-up.
            </p>

            <div className="flex flex-wrap items-center gap-3.5">
              <Link
                href="/login?plan=discovery"
                onClick={() => playSfx("click")}
                className="glossy-btn inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-base font-bold text-white"
              >
                Start free →
              </Link>
              <a
                href="#how-it-works"
                onClick={() => playSfx("click")}
                className="inline-flex items-center gap-2 rounded-full border border-purple-200 bg-white px-6 py-3.5 text-base font-semibold text-[#0f172a] hover:bg-purple-50 transition"
              >
                Watch how it works ↓
              </a>
            </div>

            <p className="text-xs font-medium text-slate-500">
              No coding. No design skills. Just plain English.
            </p>
          </div>

          {/* 3D Glossy Mascot & Client Card Visual */}
          <div className="lg:col-span-5">
            <div className="relative rounded-[2rem] border border-purple-200/80 bg-gradient-to-br from-purple-100/80 via-white to-cyan-50/70 p-6 shadow-2xl shadow-purple-900/10">
              <div className="flex items-center justify-between pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-fuchsia-400 via-purple-600 to-indigo-700 text-lg font-black text-white shadow-lg shadow-purple-500/40 ring-2 ring-white">
                    DM
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-[#0f172a]">Smile Dental Studio</p>
                    <p className="text-xs text-purple-700 font-semibold">Active Client Workspace</p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                  Live Page + CRM
                </span>
              </div>

              <div className="space-y-3 rounded-2xl bg-white/90 p-4 border border-purple-100 shadow-sm">
                <p className="text-[11px] font-bold uppercase tracking-wider text-purple-600">
                  1-Sentence Brief
                </p>
                <p className="text-sm font-medium text-slate-800">
                  &ldquo;Launch a ₹999 3D smile scan offer for working professionals in Bengaluru and build the booking page.&rdquo;
                </p>
                <div className="grid grid-cols-3 gap-2 pt-2 text-center">
                  <div className="rounded-xl bg-purple-50 p-2.5">
                    <p className="text-xs font-bold text-purple-800">3 Ads</p>
                    <p className="text-[10px] text-slate-500">Generated</p>
                  </div>
                  <div className="rounded-xl bg-fuchsia-50 p-2.5">
                    <p className="text-xs font-bold text-fuchsia-800">/p/smile</p>
                    <p className="text-[10px] text-slate-500">Hosted Live</p>
                  </div>
                  <div className="rounded-xl bg-emerald-50 p-2.5">
                    <p className="text-xs font-bold text-emerald-800">46 Leads</p>
                    <p className="text-[10px] text-slate-500">Auto-Drafted</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SUBSCRIPTION SAVINGS COMPARISON */}
      <section id="savings" className="py-20 bg-white">
        <div className="mx-auto max-w-5xl px-6">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <p className="text-xs font-bold uppercase tracking-widest text-purple-600">
              Subscription Consolidation
            </p>
            <h2 className="text-3xl font-black tracking-tight sm:text-4xl">
              How much do your AI subscriptions cost?
            </h2>
            <p className="text-slate-600">
              Let&apos;s add up the popular plans (at ₹{EXCHANGE_RATE}/$, before tax).
            </p>
          </div>

          <div className="mt-10 grid gap-6 rounded-3xl border border-purple-200 bg-gradient-to-br from-purple-50/70 to-cyan-50/40 p-6 sm:p-8 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-3">
              {COMPETITOR_TOOLS.map((tool) => (
                <div
                  key={tool.id}
                  className="flex items-center justify-between rounded-2xl bg-white px-4 py-3 border border-purple-100 shadow-xs"
                >
                  <div>
                    <p className="text-sm font-bold text-[#0f172a]">{tool.name}</p>
                    <p className="text-xs text-slate-500">{tool.category}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-extrabold text-slate-900">
                      ${tool.usdMonthly} / mo ≈ {formatMoney(tool.inrMonthly, currency)}
                    </p>
                  </div>
                </div>
              ))}
              <p className="text-xs text-slate-500 pt-1">
                Not included above: Retell AI Voice ($0.07–$0.44/min) &amp; Vapi Voice ($0.05/min).
              </p>
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl bg-[#0f172a] p-6 text-white">
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-purple-300">
                  5-Tool Monthly Total
                </p>
                <p className="text-2xl font-black">
                  {formatMoney(currentMonthlyTotalInr, currency)} / mo ·{" "}
                  {formatMoney(currentMonthlyTotalInr * 12, currency)} / yr
                </p>
                <hr className="border-white/15 my-3" />
                <p className="text-sm text-purple-200">
                  With DigitalMasW Agency at{" "}
                  <span className="font-bold text-white">{formatMoney(agencyInr, currency)}/mo</span>:
                </p>
                <p className="text-3xl font-black text-emerald-400">
                  Save {formatMoney(yearlySavingsInr, currency)} / year
                </p>
                <p className="text-xs text-purple-200/75">
                  If {formatMoney(agencyInr, currency)}/month covers the work you do across all five tools.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  playSfx("click");
                  setCalcOpen(true);
                }}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-extrabold text-[#0f172a] hover:bg-purple-100 transition"
              >
                <Calculator className="h-4 w-4 text-purple-600" />
                Calculate my savings →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE 6-STEP PRODUCT DEMO */}
      <section id="how-it-works" className="py-20 bg-purple-50/50 border-y border-purple-100">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-widest text-purple-600">
                6-Step Agency Workflow · Sample: Smile Dental
              </p>
              <h2 className="text-3xl font-black tracking-tight sm:text-4xl">
                One client brief to monthly report.
              </h2>
            </div>
            <p className="text-xs font-medium text-slate-500">
              Product demo · Sample client data · Automated sends configurable per client
            </p>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-2.5">
              {DEMO_STEPS.map((item, idx) => {
                const selected = idx === activeStep;
                return (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => {
                      playSfx("click");
                      setActiveStep(idx);
                    }}
                    className={`w-full rounded-2xl border p-4 text-left transition ${
                      selected
                        ? "border-purple-600 bg-white shadow-md shadow-purple-500/10"
                        : "border-purple-100 bg-white/60 hover:bg-white"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`mt-0.5 rounded-lg px-2 py-0.5 text-xs font-black ${
                          selected ? "bg-purple-600 text-white" : "bg-purple-100 text-purple-700"
                        }`}
                      >
                        {item.step}
                      </span>
                      <div>
                        <p className="text-sm font-extrabold text-[#0f172a]">{item.title}</p>
                        <p className="mt-1 text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7">
              <div className="flex h-full flex-col justify-between rounded-3xl border border-purple-200 bg-white p-7 shadow-xl shadow-purple-900/5">
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-800">
                      Step {currentDemo.step} Output
                    </span>
                    <span className="text-xs font-semibold text-slate-400">
                      Powered by OpenAI + DigitalMasW
                    </span>
                  </div>
                  <h3 className="text-2xl font-black text-[#0f172a]">{currentDemo.sampleTitle}</h3>
                  <ul className="space-y-3">
                    {currentDemo.sampleBullets.map((b) => (
                      <li
                        key={b}
                        className="flex items-start gap-3 rounded-2xl bg-purple-50/70 p-4 text-sm font-medium text-slate-800"
                      >
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-purple-600" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-purple-100 pt-5">
                  <span className="text-xs text-slate-500">
                    Try this live with your own client brief in 60 seconds.
                  </span>
                  <Link
                    href="/login?plan=discovery"
                    className="glossy-btn inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-bold text-white"
                  >
                    Launch Studio <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. 8-MODULE STUDIO GRID (DARK SECTION) */}
      <section id="studio" className="bg-[#0b1220] py-20 text-white">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-bold uppercase tracking-widest text-purple-300">
              AI Agency Studio
            </p>
            <h2 className="text-3xl font-black tracking-tight sm:text-4xl">
              Marketing anyone can do.
            </h2>
            <p className="text-purple-200/80">
              Choose a tool. Describe what you want. DigitalMasW generates the first version inside your client&apos;s workspace.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STUDIO_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.name}
                  href={card.name === "Meta Ads AI" ? "/app/meta-ads" : "/app/studio"}
                  className="group rounded-3xl border border-white/10 bg-white/5 p-6 transition hover:border-sky-400/50 hover:bg-white/10"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500 to-fuchsia-600 shadow-lg shadow-purple-700/40">
                      <Icon className="h-5 w-5 text-white" />
                    </div>
                    {card.soon && (
                      <span className="rounded-full bg-purple-400/20 px-2.5 py-0.5 text-[10px] font-bold uppercase text-purple-200">
                        Soon
                      </span>
                    )}
                  </div>
                  <h3 className="mt-5 text-lg font-extrabold text-white group-hover:text-purple-200">
                    {card.name}
                  </h3>
                  <p className="mt-1.5 text-sm text-purple-200/70">{card.desc}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. AI FILMS SHOWCASE */}
      <section className="bg-[#0e1a2b] py-20 text-white border-t border-white/10">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-fuchsia-300">
                Open-Book Creative Recipes
              </p>
              <h2 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">
                See how we made these.
              </h2>
              <p className="mt-2 text-purple-200/80">
                Open any film for the exact tool stack and shot-by-shot prompts. Then make your own.
              </p>
            </div>
            <Link
              href="/made"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-bold text-white hover:bg-white/20 transition"
            >
              See all 10 films <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {MADE_FILMS.slice(0, 4).map((film) => (
              <Link
                key={film.slug}
                href={`/made/${film.slug}`}
                className="group rounded-3xl border border-white/10 bg-gradient-to-b from-white/10 to-white/5 p-5 hover:border-fuchsia-400/50 transition"
              >
                <div className="flex items-center justify-between text-xs text-purple-200">
                  <span className="inline-flex items-center gap-1 font-bold text-fuchsia-300">
                    <Play className="h-3 w-3 fill-current" /> AI Film
                  </span>
                  <span className="font-mono">{film.duration}</span>
                </div>
                <h3 className="mt-4 text-lg font-extrabold text-white group-hover:text-fuchsia-200">
                  {film.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-purple-200/75 line-clamp-3">
                  {film.theme}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6 & 7. RETAINER POSITIONING + CLIENT WORKSPACES */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-6xl px-6 space-y-16">
          <div className="rounded-[2rem] border border-purple-200 bg-gradient-to-br from-[#0f172a] to-[#0c4a6e] p-8 sm:p-10 text-white">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-lg space-y-3">
                <p className="text-xs font-bold uppercase tracking-widest text-emerald-300">
                  Agency Math
                </p>
                <h2 className="text-3xl font-black sm:text-4xl">
                  Charge like an agency. Work like a freelancer.
                </h2>
                <p className="text-sm text-purple-200/80">
                  Example monthly revenue across 5 local retainers at {formatMoney(30000, currency)}/mo each:
                </p>
                <p className="text-3xl font-black text-emerald-400">
                  {formatMoney(150000, currency)} / month
                </p>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2 lg:w-1/2">
                {RETAINER_CLIENTS.map((c) => (
                  <div
                    key={c.name}
                    className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/10 px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-bold">{c.name}</p>
                      <p className="text-[11px] text-purple-200">{c.city}</p>
                    </div>
                    <span className="text-xs font-extrabold text-emerald-300">
                      {formatMoney(c.amount, currency)}/mo
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Client Workspaces + Academy */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7 rounded-3xl border border-purple-200 bg-purple-50/50 p-7 space-y-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-purple-600">
                  Isolated Client Workspaces
                </p>
                <h3 className="mt-1 text-2xl font-black">
                  Every client gets their own AI workspace.
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Keep brand tone, campaigns, hosted pages, CRM leads, and monthly history together.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                {["Smile Dental", "Aria Homes", "Moss Skin"].map((brand) => (
                  <div
                    key={brand}
                    className="rounded-2xl border border-purple-100 bg-white p-4 shadow-xs"
                  >
                    <p className="text-sm font-extrabold text-[#0f172a]">{brand}</p>
                    <p className="mt-1 text-xs text-slate-500">Brand Brain · CRM · Portal</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between rounded-3xl border border-purple-200 bg-gradient-to-br from-purple-700 to-fuchsia-700 p-7 text-white">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
                  <GraduationCap className="h-3.5 w-3.5" /> Learn DigitalMasW
                </div>
                <h3 className="text-2xl font-black">
                  Deliver client work with AI? We&apos;ll show you how.
                </h3>
                <p className="text-sm text-purple-100">
                  Step-by-step lessons from your first ₹30k proposal and AI agent setup to automated follow-ups &amp; cybersecurity.
                </p>
              </div>
              <Link
                href="/learn"
                className="mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-extrabold text-purple-900 hover:bg-purple-50 transition"
              >
                Start learning →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 9. PRICING PREVIEW */}
      <section className="py-20 bg-purple-50/40 border-t border-purple-100">
        <div className="mx-auto max-w-6xl px-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <p className="text-xs font-bold uppercase tracking-widest text-purple-600">
              Transparent GST-Inclusive Plans
            </p>
            <h2 className="text-3xl font-black sm:text-4xl">
              One subscription. An entire AI toolkit.
            </h2>
            <p className="text-sm text-slate-600">
              Unused credits roll over forever—even after cancellation. Failed AI runs auto-refund immediately.
            </p>
          </div>

          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {PRICING_PLANS.slice(1).map((plan) => (
              <div
                key={plan.id}
                className={`rounded-3xl border p-7 flex flex-col justify-between ${
                  plan.id === "agency"
                    ? "border-purple-600 bg-[#0f172a] text-white shadow-xl shadow-purple-900/20"
                    : "border-purple-200 bg-white text-[#0f172a]"
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-black">{plan.name}</h3>
                    {plan.badge && (
                      <span className="rounded-full bg-purple-500 px-3 py-0.5 text-xs font-bold text-white">
                        {plan.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-3xl font-black">
                    {formatMoney(plan.inrMonthly, currency)}
                    <span className="text-sm font-medium opacity-75"> / month</span>
                  </p>
                  <p className="text-xs font-bold uppercase tracking-wider text-purple-500">
                    {plan.creditsMonthly.toLocaleString()} AI credits / month
                  </p>
                  <ul className="space-y-2 text-sm pt-2">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={`/login?plan=${plan.id === "agency" ? "pro" : "discovery"}`}
                  className={`mt-7 block w-full rounded-full py-3 text-center text-sm font-extrabold transition ${
                    plan.id === "agency"
                      ? "glossy-btn text-white"
                      : "border border-purple-300 bg-purple-50 text-purple-900 hover:bg-purple-100"
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}

            {/* + Each Client Green Launch Card */}
            <div className="rounded-3xl border border-emerald-400 bg-gradient-to-br from-emerald-50 to-teal-50 p-7 flex flex-col justify-between text-[#0f172a]">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-black">{CLIENT_ADDON.name}</h3>
                  <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-bold uppercase text-white">
                    Not charged yet
                  </span>
                </div>
                <p className="text-3xl font-black text-emerald-900">
                  {formatMoney(CLIENT_ADDON.inrLaunch, currency)}
                  <span className="text-sm font-medium text-emerald-700"> / client / mo</span>
                </p>
                <p className="text-xs font-semibold text-emerald-700 line-through">
                  Regular {formatMoney(CLIENT_ADDON.inrRegular, currency)} / client / mo
                </p>
                <ul className="space-y-2 text-sm pt-2">
                  {CLIENT_ADDON.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href="/pricing"
                className="glossy-green-btn mt-7 block w-full rounded-full py-3 text-center text-sm font-extrabold text-white"
              >
                Explore full pricing →
              </Link>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-slate-500">
            Free 6 browser tools at <Link href="/tools" className="underline">/tools</Link> ·
            Live Meta Ads &amp; carrier voice require your external API keys when scaling.
          </p>
        </div>
      </section>

      {/* 10. BOTTOM CTA */}
      <section className="bg-gradient-to-b from-[#f8fafc] to-[#e0f2fe] py-20 text-center">
        <div className="mx-auto max-w-3xl px-6 space-y-5">
          <h2 className="text-3xl font-black tracking-tight sm:text-5xl">
            Your AI agency is one prompt away.
          </h2>
          <p className="text-slate-600 text-lg">
            If you can type a message, you can research a client, launch ads, host their landing page, and automate follow-ups.
          </p>
          <div>
            <Link
              href="/login?plan=discovery"
              className="glossy-btn inline-flex items-center gap-2 rounded-full px-8 py-4 text-base font-extrabold text-white"
            >
              Start free →
            </Link>
          </div>
          <p className="text-xs font-bold text-purple-700">
            100 free credits · No card needed · Credits never expire
          </p>
        </div>
      </section>

      <Footer />

      {/* INTERACTIVE SAVINGS CALCULATOR MODAL */}
      {calcOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-black">What do your tools cost?</h3>
              <button
                type="button"
                onClick={() => setCalcOpen(false)}
                className="rounded-full p-1.5 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3">
              {COMPETITOR_TOOLS.map((tool) => (
                <label key={tool.id} className="flex items-center justify-between gap-4 text-sm">
                  <span className="font-semibold text-slate-700">{tool.name}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-400">₹</span>
                    <input
                      type="number"
                      min={0}
                      value={toolCosts[tool.id] ?? 0}
                      onChange={(e) =>
                        setToolCosts((prev) => ({
                          ...prev,
                          [tool.id]: Math.max(0, Number(e.target.value) || 0),
                        }))
                      }
                      className="w-28 rounded-xl border border-purple-200 px-3 py-1.5 text-right font-bold"
                    />
                  </div>
                </label>
              ))}
              <label className="flex items-center justify-between gap-4 text-sm pt-2 border-t border-purple-100">
                <span className="font-semibold text-slate-700">Extra monthly costs (Voice, CRM, etc.)</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-slate-400">₹</span>
                  <input
                    type="number"
                    min={0}
                    value={extraMonthly}
                    onChange={(e) => setExtraMonthly(Math.max(0, Number(e.target.value) || 0))}
                    className="w-28 rounded-xl border border-purple-200 px-3 py-1.5 text-right font-bold"
                  />
                </div>
              </label>
            </div>

            <div className="rounded-2xl bg-[#0f172a] p-4 text-white flex items-center justify-between">
              <div>
                <p className="text-xs text-purple-300">Annual savings vs Agency (₹4,999/mo)</p>
                <p className="text-2xl font-black text-emerald-400">
                  {formatMoney(yearlySavingsInr, currency)} / year
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCalcOpen(false)}
                className="rounded-full bg-white px-5 py-2 text-sm font-extrabold text-[#0f172a]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
