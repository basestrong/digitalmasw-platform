"use client";

import { useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function AdBudgetPage() {
  const [targetCustomers, setTargetCustomers] = useState(15);
  const [closeRatePct, setCloseRatePct] = useState(25);
  const [expectedCpl, setExpectedCpl] = useState(220);
  const [customerValue, setCustomerValue] = useState(12000);

  const leadsNeeded = Math.ceil(targetCustomers / Math.max(0.01, closeRatePct / 100));
  const monthlyBudget = leadsNeeded * expectedCpl;
  const maxCplCeiling = Math.round(customerValue * (closeRatePct / 100));
  const projectedRevenue = targetCustomers * customerValue;
  const roas = monthlyBudget > 0 ? (projectedRevenue / monthlyBudget).toFixed(1) : "0";

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main className="mx-auto max-w-4xl px-6 pt-32 pb-20 space-y-8">
        <div>
          <Link href="/tools" className="text-xs font-bold text-purple-700 hover:underline">← All free tools</Link>
          <h1 className="mt-2 text-3xl font-black">Ad Budget &amp; Max CPL Calculator</h1>
          <p className="text-sm text-slate-600">Plan client ad spend backward from booked customers, close rate, and break-even lead cost.</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 rounded-3xl border border-purple-200 bg-purple-50/40 p-6">
          <div className="space-y-4">
            <label className="block text-xs font-bold">
              Target New Customers / Month ({targetCustomers})
              <input type="number" min={1} value={targetCustomers} onChange={(e) => setTargetCustomers(Math.max(1, Number(e.target.value) || 1))} className="mt-1 w-full rounded-2xl border border-purple-200 bg-white p-3 text-sm" />
            </label>
            <label className="block text-xs font-bold">
              Lead-to-Customer Close Rate ({closeRatePct}%)
              <input type="number" min={1} max={100} value={closeRatePct} onChange={(e) => setCloseRatePct(Math.min(100, Math.max(1, Number(e.target.value) || 1)))} className="mt-1 w-full rounded-2xl border border-purple-200 bg-white p-3 text-sm" />
            </label>
            <label className="block text-xs font-bold">
              Expected Cost Per Lead (₹{expectedCpl})
              <input type="number" min={10} value={expectedCpl} onChange={(e) => setExpectedCpl(Math.max(10, Number(e.target.value) || 10))} className="mt-1 w-full rounded-2xl border border-purple-200 bg-white p-3 text-sm" />
            </label>
            <label className="block text-xs font-bold">
              Average Revenue per Customer (₹{customerValue.toLocaleString("en-IN")})
              <input type="number" min={100} value={customerValue} onChange={(e) => setCustomerValue(Math.max(100, Number(e.target.value) || 100))} className="mt-1 w-full rounded-2xl border border-purple-200 bg-white p-3 text-sm" />
            </label>
          </div>

          <div className="rounded-2xl bg-[#180b29] p-6 text-white space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-purple-300">Campaign Forecast</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-white/10 p-3">
                <p className="text-[11px] text-purple-200">Monthly Ad Spend</p>
                <p className="text-xl font-black">₹{monthlyBudget.toLocaleString("en-IN")}</p>
              </div>
              <div className="rounded-xl bg-white/10 p-3">
                <p className="text-[11px] text-purple-200">Leads Needed</p>
                <p className="text-xl font-black">{leadsNeeded}</p>
              </div>
              <div className="rounded-xl bg-emerald-500/20 p-3">
                <p className="text-[11px] text-emerald-300">Max Break-Even CPL</p>
                <p className="text-xl font-black text-emerald-300">₹{maxCplCeiling.toLocaleString("en-IN")}</p>
              </div>
              <div className="rounded-xl bg-purple-600/30 p-3">
                <p className="text-[11px] text-purple-200">Projected ROAS</p>
                <p className="text-xl font-black">{roas}x</p>
              </div>
            </div>

            <div className="pt-2">
              <p className="text-xs font-bold text-purple-200 mb-2">Sensitivity Table</p>
              <table className="w-full text-xs text-left">
                <thead><tr className="text-purple-300"><th>Scenario CPL</th><th>Budget</th></tr></thead>
                <tbody>
                  {[0.75, 1, 1.35].map((m) => {
                    const cpl = Math.round(expectedCpl * m);
                    return (
                      <tr key={m} className="border-t border-white/10">
                        <td className="py-1.5">₹{cpl}</td>
                        <td className="py-1.5 font-bold">₹{(cpl * leadsNeeded).toLocaleString("en-IN")}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
