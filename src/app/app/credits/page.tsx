"use client";

import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { PRICING_PLANS } from "@/lib/catalog";

export default function CreditsPage() {
  const { data, refresh } = useWorkspace();
  const [upgrading, setUpgrading] = useState("");

  if (!data) return null;

  const switchPlan = async (planId: "free" | "discovery" | "agency") => {
    setUpgrading(planId);
    await fetch("/api/workspace", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "upgrade_plan", plan: planId }),
    });
    await refresh();
    setUpgrading("");
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black">Credits Wallet &amp; Plan</h1>
        <p className="text-sm text-slate-500">
          Unused credits roll over permanently and auto-refund if any AI call fails.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl bg-[#180b29] p-6 text-white">
          <p className="text-xs text-purple-300 font-bold uppercase">Current Balance</p>
          <p className="mt-1 text-4xl font-black">{data.workspace.creditBalance}</p>
          <p className="text-xs text-purple-200/80 mt-2">Never expires</p>
        </div>
        <div className="rounded-3xl border border-purple-200 bg-white p-6">
          <p className="text-xs text-slate-500 font-bold uppercase">Active Plan</p>
          <p className="mt-1 text-3xl font-black capitalize">{data.workspace.plan}</p>
          <p className="text-xs text-purple-700 font-semibold mt-2">
            Daily limit: {data.dailyCreditsUsed} / {data.workspace.dailyCreditLimit} used today
          </p>
        </div>
        <div className="rounded-3xl border border-emerald-200 bg-emerald-50/70 p-6 space-y-2">
          <ShieldCheck className="h-5 w-5 text-emerald-700" />
          <p className="text-sm font-extrabold text-emerald-950">Forever Rollover Active</p>
          <p className="text-xs text-emerald-800">
            Upgrading adds monthly credits directly on top of your existing balance.
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {PRICING_PLANS.map((plan) => (
          <div key={plan.id} className="rounded-3xl border border-purple-200 bg-white p-5 flex flex-col justify-between space-y-4">
            <div>
              <h2 className="text-lg font-black">{plan.name}</h2>
              <p className="text-2xl font-black mt-1">₹{plan.inrMonthly.toLocaleString("en-IN")}/mo</p>
              <p className="text-xs font-bold text-purple-700">+{plan.creditsMonthly} credits</p>
            </div>
            <button
              type="button"
              disabled={upgrading === plan.id}
              onClick={() => switchPlan(plan.id)}
              className={`rounded-full py-2.5 text-xs font-extrabold ${
                data.workspace.plan === plan.id
                  ? "bg-emerald-100 text-emerald-800"
                  : "glossy-btn text-white"
              }`}
            >
              {upgrading === plan.id
                ? "Updating..."
                : data.workspace.plan === plan.id
                ? "Current Plan (Add Renewal)"
                : `Switch to ${plan.name}`}
            </button>
          </div>
        ))}
      </div>

      {/* Credit Ledger */}
      <div className="rounded-3xl border border-purple-200 bg-white p-6 space-y-3">
        <h2 className="text-lg font-black">Immutable Credit Ledger</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-purple-100 text-slate-500">
                <th className="py-2">Kind</th>
                <th className="py-2">Module</th>
                <th className="py-2">Credits</th>
                <th className="py-2">Note</th>
                <th className="py-2">Time</th>
              </tr>
            </thead>
            <tbody>
              {data.creditTransactions.map((tx) => (
                <tr key={tx.id} className="border-b border-slate-100">
                  <td className="py-2 font-bold uppercase">{tx.kind}</td>
                  <td className="py-2">{tx.module}</td>
                  <td className={`py-2 font-black ${tx.amount > 0 ? "text-emerald-600" : tx.amount < 0 ? "text-rose-600" : "text-slate-400"}`}>
                    {tx.amount > 0 ? `+${tx.amount}` : tx.amount}
                  </td>
                  <td className="py-2 text-slate-600">{tx.note}</td>
                  <td className="py-2 text-slate-400">{new Date(tx.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
