"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

interface LineItem {
  desc: string;
  hsn: string;
  qty: number;
  rate: number;
}

const STORAGE_KEY = "digitalmasw_gst_seller";

function numberToIndianWords(num: number): string {
  const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seven" + "ty", "Eighty", "Ninety"];
  const below100 = (n: number) => (n < 20 ? ones[n] : `${tens[Math.floor(n / 10)]}${n % 10 ? " " + ones[n % 10] : ""}`);
  const below1000 = (n: number) => (n < 100 ? below100(n) : `${ones[Math.floor(n / 100)]} Hundred${n % 100 ? " " + below100(n % 100) : ""}`);
  const rounded = Math.round(num);
  if (rounded <= 0) return "Zero Rupees Only";
  const lakhs = Math.floor(rounded / 100000);
  const thousands = Math.floor((rounded % 100000) / 1000);
  const rest = rounded % 1000;
  const parts: string[] = [];
  if (lakhs) parts.push(`${below100(lakhs)} Lakh`);
  if (thousands) parts.push(`${below100(thousands)} Thousand`);
  if (rest) parts.push(below1000(rest));
  return `${parts.join(" ")} Rupees Only`;
}

export default function GstInvoicePage() {
  const [sellerName, setSellerName] = useState("DigitalMasW Agency");
  const [sellerGstin, setSellerGstin] = useState("09AAACD1234F1Z5");
  const [sellerState, setSellerState] = useState("Uttar Pradesh");
  const [upiId, setUpiId] = useState("digitalmasw@okaxis");
  const [buyerName, setBuyerName] = useState("Smile Dental Studio");
  const [buyerState, setBuyerState] = useState("Uttar Pradesh");
  const [invoiceNo, setInvoiceNo] = useState("DM-2026-001");
  const [gstRate, setGstRate] = useState(18);
  const [items, setItems] = useState<LineItem[]>([
    { desc: "Monthly AI Marketing & Lead Automation Retainer", hsn: "998361", qty: 1, rate: 30000 },
  ]);
  const [upiQr, setUpiQr] = useState("");
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as { sellerName?: string; sellerGstin?: string; sellerState?: string; upiId?: string };
        if (parsed.sellerName) setSellerName(parsed.sellerName);
        if (parsed.sellerGstin) setSellerGstin(parsed.sellerGstin);
        if (parsed.sellerState) setSellerState(parsed.sellerState);
        if (parsed.upiId) setUpiId(parsed.upiId);
      } catch {
        // ignore
      }
    }
  }, []);

  const subtotal = items.reduce((s, i) => s + i.qty * i.rate, 0);
  const isIntraState = sellerState.trim().toLowerCase() === buyerState.trim().toLowerCase();
  const taxTotal = Math.round((subtotal * gstRate) / 100);
  const grandTotal = subtotal + taxTotal;

  useEffect(() => {
    if (!upiId) return;
    const uri = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(sellerName)}&am=${grandTotal}&cu=INR`;
    QRCode.toDataURL(uri, { width: 160, margin: 1 }).then(setUpiQr).catch(() => undefined);
  }, [upiId, sellerName, grandTotal]);

  const saveBusinessMemory = () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ sellerName, sellerGstin, sellerState, upiId })
    );
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-5xl px-6 pt-28 pb-20 space-y-6">
        <div className="no-print flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link href="/tools" className="text-xs font-bold text-purple-700 hover:underline">← All free tools</Link>
            <h1 className="mt-1 text-3xl font-black">Indian GST Invoice Maker</h1>
            <p className="text-xs text-slate-500">Auto-computes CGST/SGST vs IGST, amount in words &amp; scannable UPI QR. (Standard B2B/B2C tax invoice; excludes e-invoicing &gt;₹5Cr).</p>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={saveBusinessMemory} className="rounded-full border border-purple-300 bg-white px-4 py-2 text-xs font-bold text-purple-900">
              {savedNotice ? "Saved in browser!" : "Remember my business"}
            </button>
            <button type="button" onClick={() => window.print()} className="glossy-btn rounded-full px-5 py-2 text-xs font-extrabold text-white">
              Print / Save PDF
            </button>
          </div>
        </div>

        {/* Editable Controls */}
        <div className="no-print grid gap-4 md:grid-cols-4 rounded-2xl border border-purple-200 bg-white p-4 text-xs">
          <input value={sellerName} onChange={(e) => setSellerName(e.target.value)} placeholder="Your Agency Name" className="rounded-xl border border-purple-200 px-3 py-2" />
          <input value={sellerGstin} onChange={(e) => setSellerGstin(e.target.value)} placeholder="Seller GSTIN" className="rounded-xl border border-purple-200 px-3 py-2" />
          <input value={sellerState} onChange={(e) => setSellerState(e.target.value)} placeholder="Seller State" className="rounded-xl border border-purple-200 px-3 py-2" />
          <input value={upiId} onChange={(e) => setUpiId(e.target.value)} placeholder="UPI ID for QR" className="rounded-xl border border-purple-200 px-3 py-2" />
          <input value={buyerName} onChange={(e) => setBuyerName(e.target.value)} placeholder="Client Name" className="rounded-xl border border-purple-200 px-3 py-2" />
          <input value={buyerState} onChange={(e) => setBuyerState(e.target.value)} placeholder="Client State" className="rounded-xl border border-purple-200 px-3 py-2" />
          <input value={invoiceNo} onChange={(e) => setInvoiceNo(e.target.value)} placeholder="Invoice #" className="rounded-xl border border-purple-200 px-3 py-2" />
          <select value={gstRate} onChange={(e) => setGstRate(Number(e.target.value))} className="rounded-xl border border-purple-200 px-3 py-2">
            <option value={0}>0% GST</option>
            <option value={5}>5% GST</option>
            <option value={12}>12% GST</option>
            <option value={18}>18% GST</option>
          </select>
        </div>

        {/* Printable 1-Page Invoice Sheet */}
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm space-y-6">
          <div className="flex justify-between items-start border-b border-slate-200 pb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-purple-700">Tax Invoice</p>
              <h2 className="text-2xl font-black mt-1">{sellerName}</h2>
              <p className="text-xs text-slate-600">GSTIN: {sellerGstin} · State: {sellerState}</p>
            </div>
            <div className="text-right text-xs space-y-1">
              <p><strong>Invoice #:</strong> {invoiceNo}</p>
              <p><strong>Date:</strong> {new Date().toLocaleDateString("en-IN")}</p>
              <p><strong>Supply Type:</strong> {isIntraState ? "Intra-State (CGST+SGST)" : "Inter-State (IGST)"}</p>
            </div>
          </div>

          <div className="text-sm">
            <p className="text-xs font-bold text-slate-400 uppercase">Bill To</p>
            <p className="font-extrabold text-base">{buyerName}</p>
            <p className="text-xs text-slate-600">Place of Supply: {buyerState}</p>
          </div>

          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs uppercase text-slate-500">
                <th className="py-2">Description</th>
                <th className="py-2">HSN/SAC</th>
                <th className="py-2 text-right">Qty</th>
                <th className="py-2 text-right">Rate (₹)</th>
                <th className="py-2 text-right">Total (₹)</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => (
                <tr key={idx} className="border-b border-slate-100">
                  <td className="py-3 pr-2">
                    <input
                      value={item.desc}
                      onChange={(e) =>
                        setItems((prev) => prev.map((r, i) => (i === idx ? { ...r, desc: e.target.value } : r)))
                      }
                      className="w-full font-medium outline-none"
                    />
                  </td>
                  <td className="py-3">
                    <input
                      value={item.hsn}
                      onChange={(e) =>
                        setItems((prev) => prev.map((r, i) => (i === idx ? { ...r, hsn: e.target.value } : r)))
                      }
                      className="w-20 text-xs outline-none"
                    />
                  </td>
                  <td className="py-3 text-right">
                    <input
                      type="number"
                      min={1}
                      value={item.qty}
                      onChange={(e) =>
                        setItems((prev) => prev.map((r, i) => (i === idx ? { ...r, qty: Math.max(1, Number(e.target.value) || 1) } : r)))
                      }
                      className="w-14 text-right outline-none"
                    />
                  </td>
                  <td className="py-3 text-right">
                    <input
                      type="number"
                      min={0}
                      value={item.rate}
                      onChange={(e) =>
                        setItems((prev) => prev.map((r, i) => (i === idx ? { ...r, rate: Math.max(0, Number(e.target.value) || 0) } : r)))
                      }
                      className="w-24 text-right outline-none"
                    />
                  </td>
                  <td className="py-3 text-right font-bold">
                    ₹{(item.qty * item.rate).toLocaleString("en-IN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <button
            type="button"
            onClick={() => setItems((prev) => [...prev, { desc: "Ad Creative Package", hsn: "998361", qty: 1, rate: 5000 }])}
            className="no-print text-xs font-bold text-purple-700 hover:underline"
          >
            + Add line item
          </button>

          <div className="flex flex-col sm:flex-row justify-between gap-6 pt-4 border-t border-slate-200">
            <div className="flex items-center gap-4">
              {upiQr && <img src={upiQr} alt="UPI Payment QR" className="h-24 w-24 border rounded-xl p-1" />}
              <div className="text-xs space-y-1 text-slate-600">
                <p className="font-bold text-[#180b29]">Scan to Pay via UPI</p>
                <p>{upiId}</p>
                <p className="italic">{numberToIndianWords(grandTotal)}</p>
              </div>
            </div>

            <div className="min-w-[230px] space-y-1.5 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span>₹{subtotal.toLocaleString("en-IN")}</span></div>
              {isIntraState ? (
                <>
                  <div className="flex justify-between text-xs text-slate-600"><span>CGST ({gstRate / 2}%)</span><span>₹{Math.round(taxTotal / 2).toLocaleString("en-IN")}</span></div>
                  <div className="flex justify-between text-xs text-slate-600"><span>SGST ({gstRate / 2}%)</span><span>₹{Math.round(taxTotal / 2).toLocaleString("en-IN")}</span></div>
                </>
              ) : (
                <div className="flex justify-between text-xs text-slate-600"><span>IGST ({gstRate}%)</span><span>₹{taxTotal.toLocaleString("en-IN")}</span></div>
              )}
              <div className="flex justify-between border-t border-slate-200 pt-2 text-lg font-black">
                <span>Grand Total</span>
                <span>₹{grandTotal.toLocaleString("en-IN")}</span>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
