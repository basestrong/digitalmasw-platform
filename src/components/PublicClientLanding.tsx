"use client";

import { useState } from "react";
import { MessageSquare, Send, CheckCircle2, X } from "lucide-react";

interface LandingContent {
  headline: string;
  subheadline: string;
  ctaText: string;
  highlights: string[];
  faqs: { q: string; a: string }[];
}

export function PublicClientLanding({
  slug,
  clientName,
  trade,
  city,
  offer,
  content,
}: {
  slug: string;
  clientName: string;
  trade: string;
  city: string;
  offer: string;
  content: LandingContent;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedMsg, setSubmittedMsg] = useState("");

  // AI Visitor Chat Assistant Widget
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<{ role: "user" | "ai"; text: string }[]>([
    {
      role: "ai",
      text: `Hi! Welcome to ${clientName}. Ask anything about "${offer}" or submit the form for a quick callback!`,
    },
  ]);
  const [chatBusy, setChatBusy] = useState(false);

  const submitLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/public-lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "submit_lead", slug, name, phone, email, message }),
      });
      const json = (await res.json()) as { message?: string };
      setSubmittedMsg(json.message || "Request received!");
      setName("");
      setPhone("");
      setEmail("");
      setMessage("");
    } finally {
      setSubmitting(false);
    }
  };

  const askAssistant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const q = chatInput.trim();
    setChatMessages((prev) => [...prev, { role: "user", text: q }]);
    setChatInput("");
    setChatBusy(true);
    try {
      const res = await fetch("/api/public-lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "visitor_chat", slug, chatQuestion: q }),
      });
      const json = (await res.json()) as { answer?: string };
      setChatMessages((prev) => [
        ...prev,
        { role: "ai", text: json.answer || "Please fill out the form above and our team will confirm right away." },
      ]);
    } finally {
      setChatBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 via-white to-purple-50 text-[#0f172a]">
      <header className="border-b border-purple-100 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div>
            <p className="font-black text-lg">{clientName}</p>
            <p className="text-xs text-purple-700 font-semibold">{trade} · {city || "India"}</p>
          </div>
          <a href="#book" className="glossy-btn rounded-full px-5 py-2 text-xs font-extrabold text-white">
            {content.ctaText}
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-16 grid gap-12 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 space-y-8">
          <div className="space-y-4">
            <span className="inline-block rounded-full bg-purple-100 px-3.5 py-1 text-xs font-bold text-purple-900">
              Featured Offer · {offer}
            </span>
            <h1 className="text-4xl font-black tracking-tight sm:text-5xl leading-tight">
              {content.headline}
            </h1>
            <p className="text-lg text-slate-600 leading-relaxed">{content.subheadline}</p>
          </div>

          <div className="space-y-3">
            {content.highlights.map((h) => (
              <div key={h} className="flex items-center gap-3 rounded-2xl border border-purple-100 bg-white p-4 shadow-xs">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                <span className="text-sm font-bold">{h}</span>
              </div>
            ))}
          </div>

          <div className="space-y-3 pt-4">
            <h2 className="text-xl font-black">Frequently Asked Questions</h2>
            {content.faqs.map((faq) => (
              <div key={faq.q} className="rounded-2xl border border-purple-100 bg-white p-4">
                <p className="text-sm font-extrabold">{faq.q}</p>
                <p className="mt-1 text-xs text-slate-600">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Lead Capture Form */}
        <div id="book" className="lg:col-span-5 rounded-3xl border border-purple-200 bg-white p-7 shadow-xl space-y-5">
          <h2 className="text-2xl font-black">{content.ctaText}</h2>
          <p className="text-xs text-slate-500">Enter your details below. Our team replies promptly on WhatsApp or call.</p>

          {submittedMsg ? (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 text-sm font-bold text-emerald-900 space-y-2">
              <p>{submittedMsg}</p>
              <button type="button" onClick={() => setSubmittedMsg("")} className="text-xs underline">
                Submit another request
              </button>
            </div>
          ) : (
            <form onSubmit={submitLead} className="space-y-3">
              <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your Name *" className="w-full rounded-2xl border border-purple-200 px-4 py-3 text-sm" />
              <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="WhatsApp / Phone Number *" className="w-full rounded-2xl border border-purple-200 px-4 py-3 text-sm" />
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email (optional)" className="w-full rounded-2xl border border-purple-200 px-4 py-3 text-sm" />
              <textarea rows={3} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Preferred day/time or questions..." className="w-full rounded-2xl border border-purple-200 p-3 text-sm" />
              <button type="submit" disabled={submitting} className="glossy-btn w-full rounded-full py-3.5 text-sm font-extrabold text-white">
                {submitting ? "Sending..." : content.ctaText}
              </button>
            </form>
          )}
          <p className="text-[10px] text-center text-slate-400">Powered by DigitalMasW Agency OS</p>
        </div>
      </main>

      {/* AI Visitor Chat Assistant */}
      <div className="fixed bottom-5 right-5 z-40">
        {chatOpen ? (
          <div className="w-80 rounded-3xl border border-purple-200 bg-white shadow-2xl overflow-hidden flex flex-col">
            <div className="bg-[#0f172a] text-white px-4 py-3 flex items-center justify-between">
              <span className="text-xs font-extrabold">{clientName} AI Assistant</span>
              <button type="button" onClick={() => setChatOpen(false)}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="h-64 overflow-y-auto p-3 space-y-2 text-xs">
              {chatMessages.map((m, i) => (
                <div key={i} className={`rounded-2xl p-2.5 ${m.role === "user" ? "bg-purple-600 text-white ml-6" : "bg-purple-50 text-slate-800 mr-6"}`}>
                  {m.text}
                </div>
              ))}
              {chatBusy && <p className="text-[11px] text-slate-400">Typing...</p>}
            </div>
            <form onSubmit={askAssistant} className="flex border-t border-purple-100 p-2 gap-1.5">
              <input value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Ask a question..." className="flex-1 rounded-full border border-purple-200 px-3 py-1.5 text-xs outline-none" />
              <button type="submit" className="rounded-full bg-purple-700 p-2 text-white">
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setChatOpen(true)}
            className="glossy-btn inline-flex items-center gap-2 rounded-full px-5 py-3 text-xs font-extrabold text-white shadow-xl"
          >
            <MessageSquare className="h-4 w-4" /> Chat with {clientName}
          </button>
        )}
      </div>
    </div>
  );
}
