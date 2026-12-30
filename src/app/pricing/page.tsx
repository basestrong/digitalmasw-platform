"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CLIENT_ADDON, CurrencyCode, formatMoney, PRICING_PLANS } from "@/lib/catalog";

export default function PricingPage() {
  const [currency, setCurrency] = useState<CurrencyCode>("INR");

  return (
    <div className="min-h-screen bg-white">
      <Navbar currency={currency} onCurrencyChange={setCurrency} />
      <main className="mx-auto max-w-6xl px-6 pt-32 pb-20 space-y-16">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="inline-block rounded-full bg-purple-100 px-3.5 py-1 text-xs font-bold text-purple-800">
            GST included · Cancel anytime · Credits never expire
          </span>
          <h1 className="text-4xl font-black tracking-tight sm:text-5xl">
            Simple plans built for solo freelancers &amp; agencies.
          </h1>
          <p className="text-slate-600">
            Start with 100 free credits (no card needed). Unused monthly credits roll over forever—even after cancellation.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-4">
          {PRICING_PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-3xl border p-6 flex flex-col justify-between ${
                plan.id === "agency"
                  ? "border-purple-600 bg-[#180b29] text-white shadow-xl"
                  : "border-purple-200 bg-white"
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-black">{plan.name}</h2>
                  {plan.badge && (
                    <span className="rounded-full bg-purple-500 px-2.5 py-0.5 text-[10px] font-bold text-white">
                      {plan.badge}
                    </span>
                  )}
                </div>
                <p className="text-3xl font-black">
                  {formatMoney(plan.inrMonthly, currency)}
                  <span className="text-xs font-normal opacity-75"> / mo</span>
                </p>
                <p className="text-xs font-bold text-purple-500">
                  {plan.creditsMonthly.toLocaleString()} credits {plan.id === "free" ? "to start" : "/ month"}
                </p>
                <p className={`text-xs ${plan.id === "agency" ? "text-purple-200" : "text-slate-500"}`}>
                  {plan.tagline}
                </p>
                <ul className="space-y-2 text-xs pt-2">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href={`/login?plan=${plan.id === "agency" ? "pro" : "discovery"}`}
                className={`mt-6 block rounded-full py-2.5 text-center text-xs font-extrabold ${
                  plan.id === "agency"
                    ? "glossy-btn text-white"
                    : "bg-purple-100 text-purple-900 hover:bg-purple-200"
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}

          <div className="rounded-3xl border border-emerald-400 bg-emerald-50/70 p-6 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-black">{CLIENT_ADDON.name}</h2>
                <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                  Beta Free
                </span>
              </div>
              <p className="text-3xl font-black text-emerald-950">
                {formatMoney(CLIENT_ADDON.inrLaunch, currency)}
                <span className="text-xs font-normal text-emerald-700"> / client</span>
              </p>
              <p className="text-xs text-emerald-700 line-through">
                Regular {formatMoney(CLIENT_ADDON.inrRegular, currency)} / client
              </p>
              <ul className="space-y-2 text-xs pt-2 text-slate-700">
                {CLIENT_ADDON.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
            <Link
              href="/login?plan=pro"
              className="glossy-green-btn mt-6 block rounded-full py-2.5 text-center text-xs font-extrabold text-white"
            >
              Start Agency + Clients →
            </Link>
          </div>
        </div>

        <div className="rounded-3xl border border-purple-200 bg-purple-50/60 p-8 grid gap-6 md:grid-cols-3">
          <div className="space-y-2">
            <ShieldCheck className="h-6 w-6 text-purple-600" />
            <h3 className="font-extrabold">Reserve &amp; Auto-Refund</h3>
            <p className="text-sm text-slate-600">
              You see the exact credit cost before running any AI tool. If generation fails, credits automatically return to your balance.
            </p>
          </div>
          <div className="space-y-2">
            <ShieldCheck className="h-6 w-6 text-purple-600" />
            <h3 className="font-extrabold">Credits Roll Over Forever</h3>
            <p className="text-sm text-slate-600">
              Unused monthly credits carry over indefinitely and remain usable even after you cancel a paid subscription.
            </p>
          </div>
          <div className="space-y-2">
            <ShieldCheck className="h-6 w-6 text-purple-600" />
            <h3 className="font-extrabold">Upgrade Anytime</h3>
            <p className="text-sm text-slate-600">
              Upgrading from Discovery to Agency adds 2,000 credits on top of your existing balance immediately.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
