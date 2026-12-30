"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

type QrMode = "url" | "upi" | "wifi" | "vcard" | "text";

function ensureReadableHex(hex: string): { safe: string; darkened: boolean } {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return { safe: "#180b29", darkened: false };
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  if (lum > 0.58) {
    // Auto-darken low-contrast QR color so phone cameras reliably scan
    const nr = Math.round(r * 0.4).toString(16).padStart(2, "0");
    const ng = Math.round(g * 0.4).toString(16).padStart(2, "0");
    const nb = Math.round(b * 0.4).toString(16).padStart(2, "0");
    return { safe: `#${nr}${ng}${nb}`, darkened: true };
  }
  return { safe: hex, darkened: false };
}

export default function QrCodeMakerPage() {
  const [mode, setMode] = useState<QrMode>("url");
  const [urlVal, setUrlVal] = useState("https://digitalmasw.com");
  const [upiId, setUpiId] = useState("merchant@okicici");
  const [upiName, setUpiName] = useState("DigitalMasW");
  const [upiAmt, setUpiAmt] = useState("999");
  const [wifiSsid, setWifiSsid] = useState("StudioGuest");
  const [wifiPass, setWifiPass] = useState("welcome123");
  const [vName, setVName] = useState("Jagatjit Barik");
  const [vPhone, setVPhone] = useState("+919811309696");
  const [textVal, setTextVal] = useState("Scan for today's special offer!");
  const [color, setColor] = useState("#5b21b6");
  const [qrPng, setQrPng] = useState("");
  const [qrSvg, setQrSvg] = useState("");

  const { safe: safeColor, darkened } = ensureReadableHex(color);

  const payload =
    mode === "url"
      ? urlVal || "https://digitalmasw.com"
      : mode === "upi"
      ? `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(upiName)}&am=${encodeURIComponent(upiAmt)}&cu=INR`
      : mode === "wifi"
      ? `WIFI:T:WPA;S:${wifiSsid};P:${wifiPass};;`
      : mode === "vcard"
      ? `BEGIN:VCARD\nVERSION:3.0\nFN:${vName}\nTEL:${vPhone}\nEND:VCARD`
      : textVal || "DigitalMasW";

  useEffect(() => {
    QRCode.toDataURL(payload, { width: 420, margin: 2, color: { dark: safeColor, light: "#ffffff" } })
      .then(setQrPng)
      .catch(() => undefined);
    QRCode.toString(payload, { type: "svg", margin: 2, color: { dark: safeColor, light: "#ffffff" } })
      .then(setQrSvg)
      .catch(() => undefined);
  }, [payload, safeColor]);

  const downloadSvg = () => {
    const blob = new Blob([qrSvg], { type: "image/svg+xml" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `digitalmasw-${mode}-qr.svg`;
    a.click();
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main className="mx-auto max-w-4xl px-6 pt-32 pb-20 space-y-8">
        <div>
          <Link href="/tools" className="text-xs font-bold text-purple-700 hover:underline">← All free tools</Link>
          <h1 className="mt-2 text-3xl font-black">Multi-Mode QR Code Maker</h1>
          <p className="text-sm text-slate-600">Link, UPI payment, Wi-Fi, Contact vCard, or plain text with automatic contrast protection.</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(["url", "upi", "wifi", "vcard", "text"] as QrMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase ${
                mode === m ? "bg-purple-600 text-white" : "bg-purple-50 text-purple-900"
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-12 rounded-3xl border border-purple-200 bg-purple-50/40 p-6">
          <div className="md:col-span-7 space-y-4">
            {mode === "url" && (
              <div>
                <label className="text-xs font-bold">Destination URL</label>
                <input value={urlVal} onChange={(e) => setUrlVal(e.target.value)} className="mt-1 w-full rounded-2xl border border-purple-200 bg-white p-3 text-sm" />
              </div>
            )}
            {mode === "upi" && (
              <div className="space-y-3">
                <input value={upiId} onChange={(e) => setUpiId(e.target.value)} placeholder="UPI ID (e.g., name@okaxis)" className="w-full rounded-2xl border border-purple-200 bg-white p-3 text-sm" />
                <input value={upiName} onChange={(e) => setUpiName(e.target.value)} placeholder="Payee Name" className="w-full rounded-2xl border border-purple-200 bg-white p-3 text-sm" />
                <input value={upiAmt} onChange={(e) => setUpiAmt(e.target.value)} placeholder="Amount (INR)" className="w-full rounded-2xl border border-purple-200 bg-white p-3 text-sm" />
              </div>
            )}
            {mode === "wifi" && (
              <div className="space-y-3">
                <input value={wifiSsid} onChange={(e) => setWifiSsid(e.target.value)} placeholder="Network SSID" className="w-full rounded-2xl border border-purple-200 bg-white p-3 text-sm" />
                <input value={wifiPass} onChange={(e) => setWifiPass(e.target.value)} placeholder="Wi-Fi Password" className="w-full rounded-2xl border border-purple-200 bg-white p-3 text-sm" />
              </div>
            )}
            {mode === "vcard" && (
              <div className="space-y-3">
                <input value={vName} onChange={(e) => setVName(e.target.value)} placeholder="Full Name" className="w-full rounded-2xl border border-purple-200 bg-white p-3 text-sm" />
                <input value={vPhone} onChange={(e) => setVPhone(e.target.value)} placeholder="Phone Number" className="w-full rounded-2xl border border-purple-200 bg-white p-3 text-sm" />
              </div>
            )}
            {mode === "text" && (
              <textarea rows={4} value={textVal} onChange={(e) => setTextVal(e.target.value)} className="w-full rounded-2xl border border-purple-200 bg-white p-3 text-sm" />
            )}

            <div className="flex items-center gap-3 pt-2">
              <label className="text-xs font-bold">QR Color</label>
              <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-9 w-14 cursor-pointer rounded" />
              {darkened && (
                <span className="text-xs font-semibold text-amber-700">
                  Auto-darkened to {safeColor} for scannable contrast
                </span>
              )}
            </div>
          </div>

          <div className="md:col-span-5 flex flex-col items-center justify-center rounded-2xl bg-white p-6 border border-purple-100 space-y-4">
            {qrPng && <img src={qrPng} alt="Generated QR" className="h-48 w-48" />}
            <div className="flex gap-2 w-full">
              {qrPng && (
                <a href={qrPng} download={`qr-${mode}.png`} className="flex-1 text-center rounded-full bg-[#180b29] py-2 text-xs font-bold text-white">
                  Download PNG
                </a>
              )}
              <button type="button" onClick={downloadSvg} className="flex-1 rounded-full border border-purple-300 py-2 text-xs font-bold text-purple-900">
                Download SVG
              </button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
