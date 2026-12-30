"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const CHANNELS = [
  { label: "Instagram", source: "instagram", medium: "social" },
  { label: "WhatsApp", source: "whatsapp", medium: "messaging" },
  { label: "FB/IG Ads", source: "meta", medium: "cpc" },
  { label: "Poster / QR", source: "poster", medium: "qr" },
  { label: "Email", source: "email", medium: "newsletter" },
  { label: "SMS", source: "sms", medium: "text" },
  { label: "Google Ads", source: "google", medium: "cpc" },
  { label: "Creator / Partner", source: "creator", medium: "referral" },
];

export default function CampaignLinkPage() {
  const [baseUrl, setBaseUrl] = useState("https://digitalmasw.com/p/smile-dental");
  const [source, setSource] = useState("meta");
  const [medium, setMedium] = useState("cpc");
  const [campaign, setCampaign] = useState("smile_scan_999");
  const [qrPng, setQrPng] = useState("");
  const [copied, setCopied] = useState("");

  const fullUrl = (() => {
    try {
      const u = new URL(baseUrl.startsWith("http") ? baseUrl : `https://${baseUrl}`);
      if (source) u.searchParams.set("utm_source", source);
      if (medium) u.searchParams.set("utm_medium", medium);
      if (campaign) u.searchParams.set("utm_campaign", campaign);
      return u.toString();
    } catch {
      return baseUrl;
    }
  })();

  useEffect(() => {
    QRCode.toDataURL(fullUrl, { width: 300, margin: 2 }).then(setQrPng).catch(() => undefined);
  }, [fullUrl]);

  const sheetRow = `${campaign}\t${source}\t${medium}\t${fullUrl}`;

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main className="mx-auto max-w-4xl px-6 pt-32 pb-20 space-y-8">
        <div>
          <Link href="/tools" className="text-xs font-bold text-purple-700 hover:underline">← All free tools</Link>
          <h1 className="mt-2 text-3xl font-black">Campaign UTM Link &amp; Poster QR Builder</h1>
          <p className="text-sm text-slate-600">Tag every ad, WhatsApp broadcast, creator shoutout, and print poster cleanly.</p>
        </div>

        <div className="grid gap-6 md:grid-cols-12 rounded-3xl border border-purple-200 bg-purple-50/40 p-6">
          <div className="md:col-span-7 space-y-4">
            <div>
              <label className="text-xs font-bold">Landing Page URL</label>
              <input value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} className="mt-1 w-full rounded-2xl border border-purple-200 bg-white p-3 text-sm" />
            </div>

            <div>
              <label className="text-xs font-bold">Channel Presets</label>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {CHANNELS.map((c) => (
                  <button
                    key={c.label}
                    type="button"
                    onClick={() => {
                      setSource(c.source);
                      setMedium(c.medium);
                    }}
                    className={`rounded-full px-3 py-1 text-xs font-bold border ${
                      source === c.source && medium === c.medium
                        ? "bg-purple-600 text-white border-purple-600"
                        : "bg-white text-purple-900 border-purple-200"
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <input value={source} onChange={(e) => setSource(e.target.value)} placeholder="utm_source" className="rounded-xl border border-purple-200 bg-white p-2.5 text-xs" />
              <input value={medium} onChange={(e) => setMedium(e.target.value)} placeholder="utm_medium" className="rounded-xl border border-purple-200 bg-white p-2.5 text-xs" />
              <input value={campaign} onChange={(e) => setCampaign(e.target.value)} placeholder="utm_campaign" className="rounded-xl border border-purple-200 bg-white p-2.5 text-xs" />
            </div>

            <div className="rounded-2xl bg-white p-4 border border-purple-100 space-y-3">
              <p className="text-xs font-mono break-all text-purple-900">{fullUrl}</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(fullUrl);
                    setCopied("url");
                    setTimeout(() => setCopied(""), 1600);
                  }}
                  className="glossy-btn rounded-full px-4 py-1.5 text-xs font-bold text-white"
                >
                  {copied === "url" ? "Copied URL!" : "Copy tagged URL"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(sheetRow);
                    setCopied("sheet");
                    setTimeout(() => setCopied(""), 1600);
                  }}
                  className="rounded-full border border-purple-300 px-4 py-1.5 text-xs font-bold text-purple-900"
                >
                  {copied === "sheet" ? "Copied row!" : "Copy for Google Sheet"}
                </button>
              </div>
            </div>
          </div>

          <div className="md:col-span-5 flex flex-col items-center justify-center rounded-2xl bg-white p-6 border border-purple-100 space-y-3">
            {qrPng && <img src={qrPng} alt="Campaign QR" className="h-44 w-44" />}
            {qrPng && (
              <a href={qrPng} download={`utm-${campaign || "qr"}.png`} className="rounded-full bg-[#180b29] px-5 py-2 text-xs font-bold text-white">
                Download Poster QR
              </a>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
