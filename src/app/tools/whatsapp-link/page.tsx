"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const PRESETS = [
  { label: "English Offer", text: "Hi! I saw your offer and want to book a consultation slot." },
  { label: "Hinglish Enquiry", text: "Namaste! Mujhe aapke plan aur pricing ki details chahiye." },
  { label: "Hindi", text: "नमस्ते! कृपया मुझे अपनी सेवा और अपॉइंटमेंट समय की जानकारी दें।" },
  { label: "Demo Request", text: "Hey DigitalMasW team, please share a demo for my business." },
];

export default function WhatsAppLinkPage() {
  const [countryCode, setCountryCode] = useState("91");
  const [phone, setPhone] = useState("9811309696");
  const [message, setMessage] = useState(PRESETS[0].text);
  const [qrPng, setQrPng] = useState("");
  const [qrSvg, setQrSvg] = useState("");
  const [copied, setCopied] = useState(false);

  const cleanPhone = `${countryCode.replace(/\D/g, "")}${phone.replace(/\D/g, "")}`;
  const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;

  useEffect(() => {
    QRCode.toDataURL(waUrl, { width: 420, margin: 2, color: { dark: "#0f172a", light: "#ffffff" } })
      .then(setQrPng)
      .catch(() => undefined);
    QRCode.toString(waUrl, { type: "svg", margin: 2, color: { dark: "#0f172a", light: "#ffffff" } })
      .then(setQrSvg)
      .catch(() => undefined);
  }, [waUrl]);

  const downloadSvg = () => {
    const blob = new Blob([qrSvg], { type: "image/svg+xml" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "whatsapp-qr.svg";
    a.click();
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main className="mx-auto max-w-4xl px-6 pt-32 pb-20 space-y-8">
        <div>
          <Link href="/tools" className="text-xs font-bold text-purple-700 hover:underline">← All free tools</Link>
          <h1 className="mt-2 text-3xl font-black">WhatsApp Link &amp; QR Generator</h1>
          <p className="text-sm text-slate-600">Create an instant wa.me link with prefilled English/Hindi/Hinglish text and printable QR card.</p>
        </div>

        <div className="grid gap-6 md:grid-cols-12 rounded-3xl border border-purple-200 bg-purple-50/40 p-6">
          <div className="md:col-span-7 space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700">Country Code</label>
                <input
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="mt-1 w-full rounded-2xl border border-purple-200 bg-white px-3 py-2 text-sm font-bold"
                />
              </div>
              <div className="col-span-2">
                <label className="text-xs font-bold text-slate-700">WhatsApp Number</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9811309696"
                  className="mt-1 w-full rounded-2xl border border-purple-200 bg-white px-3 py-2 text-sm font-bold"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700">Quick Presets</label>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setMessage(p.text)}
                    className="rounded-full border border-purple-200 bg-white px-3 py-1 text-xs font-semibold hover:bg-purple-100"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700">Prefilled Message</label>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-purple-200 bg-white p-3 text-sm"
              />
            </div>

            <div className="rounded-2xl bg-white p-3 border border-purple-100 space-y-2">
              <p className="text-[11px] font-bold text-slate-500">Generated wa.me Link</p>
              <p className="text-xs font-mono break-all text-purple-800">{waUrl}</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(waUrl);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1800);
                  }}
                  className="glossy-btn rounded-full px-4 py-1.5 text-xs font-bold text-white"
                >
                  {copied ? "Copied!" : "Copy link"}
                </button>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full border border-emerald-500 px-4 py-1.5 text-xs font-bold text-emerald-700"
                >
                  Test in WhatsApp ↗
                </a>
              </div>
            </div>
          </div>

          <div className="md:col-span-5 flex flex-col items-center justify-center rounded-2xl bg-white p-6 border border-purple-100 text-center space-y-4">
            {qrPng && <img src={qrPng} alt="WhatsApp QR Code" className="h-48 w-48 rounded-xl" />}
            <p className="text-xs font-bold text-slate-600">Scan to message +{cleanPhone}</p>
            <div className="flex gap-2 w-full">
              {qrPng && (
                <a
                  href={qrPng}
                  download="whatsapp-qr.png"
                  className="flex-1 rounded-full bg-[#0f172a] py-2 text-xs font-bold text-white"
                >
                  PNG
                </a>
              )}
              <button
                type="button"
                onClick={downloadSvg}
                className="flex-1 rounded-full border border-purple-300 py-2 text-xs font-bold text-purple-900"
              >
                SVG
              </button>
            </div>
            <p className="text-[10px] text-slate-400">Made with DigitalMasW</p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
