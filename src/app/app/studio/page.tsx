"use client";

import { useState } from "react";
import Link from "next/link";
import { Sparkles, Mic, Volume2, ExternalLink, Copy, Check } from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { STUDIO_MODULES, type StudioModule } from "@/lib/catalog";
import { playSfx } from "@/lib/sfx";

const RUNNABLE_STUDIOS = STUDIO_MODULES.filter((m) => m.id !== "ask");

function FormattedDeliverable({ text }: { text: string }) {
  return (
    <div className="space-y-1.5 text-sm leading-relaxed text-slate-700">
      {text.split("\n").map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-1" />;
        if (trimmed === "---") return <hr key={i} className="my-2 border-purple-100" />;
        if (/^#{1,4}\s+/.test(trimmed)) {
          return (
            <h5 key={i} className="pt-2 text-sm font-black text-[#0f172a]">
              {trimmed.replace(/^#{1,4}\s+/, "").replace(/\*\*/g, "")}
            </h5>
          );
        }
        const parts = trimmed.split(/(\*\*[^*]+\*\*)/g);
        return (
          <p key={i}>
            {parts.map((part, idx) =>
              part.startsWith("**") && part.endsWith("**") ? (
                <strong key={idx} className="font-bold text-[#0f172a]">
                  {part.slice(2, -2)}
                </strong>
              ) : (
                <span key={idx}>{part}</span>
              )
            )}
          </p>
        );
      })}
    </div>
  );
}

export default function StudioPage() {
  const { data, activeClient, refresh } = useWorkspace();
  const [selectedId, setSelectedId] = useState<StudioModule["id"]>("research");
  const [prompt, setPrompt] = useState("");
  const [competitorUrl, setCompetitorUrl] = useState("");
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState("");

  // Voice Receptionist Browser Simulator state
  const [voiceInput, setVoiceInput] = useState("");
  const [voiceHistory, setVoiceHistory] = useState<{ role: "user" | "assistant"; content: string }[]>([]);
  const [listening, setListening] = useState(false);

  if (!data || !activeClient) return null;

  const activeStudio = RUNNABLE_STUDIOS.find((s) => s.id === selectedId) || RUNNABLE_STUDIOS[0];
  const clientAssets = data.assets.filter(
    (a) => a.clientId === activeClient.id && a.studio === selectedId
  );

  const runStudio = async (e: React.FormEvent) => {
    e.preventDefault();
    setRunning(true);
    setError("");
    try {
      const res = await fetch("/api/ai/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studio: selectedId,
          clientId: activeClient.id,
          prompt: prompt.trim() || activeStudio.placeholder,
          competitorUrl,
        }),
      });
      const json = (await res.json()) as { error?: string; refunded?: number };
      if (!res.ok) {
        setError(
          json.refunded
            ? `${json.error} (${json.refunded} credits auto-refunded!)`
            : json.error || "Generation failed."
        );
      } else {
        playSfx("success");
        setPrompt("");
        await refresh();
      }
    } finally {
      setRunning(false);
    }
  };

  const speakText = (text: string) => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 1.02;
      window.speechSynthesis.speak(utter);
    }
  };

  const sendVoiceTurn = async (textOverride?: string) => {
    const userMsg = (textOverride ?? voiceInput).trim();
    if (!userMsg) return;
    const nextHistory = [...voiceHistory, { role: "user" as const, content: userMsg }];
    setVoiceHistory(nextHistory);
    setVoiceInput("");
    setRunning(true);
    setError("");
    try {
      const res = await fetch("/api/ai/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studio: "voice",
          clientId: activeClient.id,
          prompt: prompt.trim() || `Warm receptionist for ${activeClient.name}`,
          voiceHistory: nextHistory,
          saveAsset: false,
        }),
      });
      const json = (await res.json()) as { replyText?: string; error?: string };
      if (!res.ok) {
        setError(json.error || "Voice test error.");
      } else if (json.replyText) {
        setVoiceHistory([...nextHistory, { role: "assistant", content: json.replyText }]);
        speakText(json.replyText);
        await refresh();
      }
    } finally {
      setRunning(false);
    }
  };

  const startMicDictation = () => {
    const w = window as unknown as {
      SpeechRecognition?: new () => { lang: string; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onend: () => void; start: () => void };
      webkitSpeechRecognition?: new () => { lang: string; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onend: () => void; start: () => void };
    };
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) {
      setError("Browser speech recognition is unavailable in this browser; type your message below.");
      return;
    }
    const rec = new SR();
    rec.lang = "en-IN";
    setListening(true);
    rec.onresult = (ev) => {
      const transcript = ev.results?.[0]?.[0]?.transcript || "";
      if (transcript) sendVoiceTurn(transcript);
    };
    rec.onend = () => setListening(false);
    rec.start();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black">AI Creation Studios</h1>
          <p className="text-sm text-slate-500">
            Active client: <strong>{activeClient.name}</strong> · Exact cost shown before running · Auto-refund on error
          </p>
        </div>
        <Link
          href={`/p/${activeClient.publicSlug}`}
          prefetch={false}
          target="_blank"
          className="inline-flex items-center gap-1.5 rounded-full border border-purple-300 bg-white px-4 py-2 text-xs font-bold text-purple-900"
        >
          View Client Live Page <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Studio Module Selector */}
      <div className="flex flex-wrap gap-2">
        {RUNNABLE_STUDIOS.map((mod) => (
          <button
            key={mod.id}
            type="button"
            onClick={() => {
              playSfx("click");
              setSelectedId(mod.id);
              setError("");
            }}
            className={`rounded-full px-4 py-2 text-xs font-bold transition border ${
              selectedId === mod.id
                ? "bg-[#0f172a] text-white border-[#0f172a]"
                : "bg-white text-slate-700 border-purple-200 hover:bg-purple-50"
            }`}
          >
            {mod.name} ({mod.creditCost} cr)
          </button>
        ))}
      </div>

      {/* Active Studio Card */}
      <div className="rounded-3xl border border-purple-200 bg-white p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-black">{activeStudio.name}</h2>
            <p className="text-xs text-slate-500">{activeStudio.shortDesc}</p>
          </div>
          <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-extrabold text-purple-900">
            Estimated cost: {activeStudio.creditCost} credits
          </span>
        </div>

        <form onSubmit={runStudio} className="space-y-3">
          {selectedId === "research" && (
            <input
              type="url"
              value={competitorUrl}
              onChange={(e) => setCompetitorUrl(e.target.value)}
              placeholder="Optional competitor URL to scan (e.g., https://example.com)"
              className="w-full rounded-2xl border border-purple-200 px-4 py-2.5 text-sm outline-none focus:border-purple-600"
            />
          )}

          <textarea
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={activeStudio.placeholder}
            className="w-full rounded-2xl border border-purple-200 p-4 text-sm outline-none focus:border-purple-600"
          />

          {error && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-400">
              Leave blank to run the suggested sample prompt above.
            </span>
            <button
              type="submit"
              disabled={running}
              className="glossy-btn inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-extrabold text-white disabled:opacity-60"
            >
              <Sparkles className="h-4 w-4" />
              {running ? "Generating..." : `Generate (${activeStudio.creditCost} credits)`}
            </button>
          </div>
        </form>

        {/* Browser Voice Receptionist Simulator */}
        {selectedId === "voice" && (
          <div className="mt-6 rounded-2xl border border-purple-200 bg-purple-50/50 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black">Live Browser Voice Receptionist Simulator</h3>
                <p className="text-xs text-slate-500">Speak via microphone or type a caller message (1 credit / AI reply · Browser TTS audio).</p>
              </div>
              <button
                type="button"
                onClick={startMicDictation}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold ${
                  listening ? "bg-rose-600 text-white" : "bg-[#0f172a] text-white"
                }`}
              >
                <Mic className="h-3.5 w-3.5" />
                {listening ? "Listening..." : "Speak as Caller"}
              </button>
            </div>

            <div className="max-h-56 overflow-y-auto space-y-2 rounded-xl bg-white p-3 border border-purple-100">
              {voiceHistory.length === 0 && (
                <p className="text-xs text-slate-400">
                  Start testing: click &ldquo;Speak as Caller&rdquo; or type &ldquo;Hi, what is the price for your main offer?&rdquo;
                </p>
              )}
              {voiceHistory.map((m, idx) => (
                <div
                  key={idx}
                  className={`rounded-xl px-3 py-2 text-xs ${
                    m.role === "user" ? "bg-slate-100 text-slate-800" : "bg-purple-100 text-purple-950 font-medium"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold">{m.role === "user" ? "Caller" : "AI Receptionist"}</span>
                    {m.role === "assistant" && (
                      <button type="button" onClick={() => speakText(m.content)} className="text-purple-700">
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <p className="mt-1">{m.content}</p>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                value={voiceInput}
                onChange={(e) => setVoiceInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    sendVoiceTurn();
                  }
                }}
                placeholder="Type caller question..."
                className="flex-1 rounded-full border border-purple-200 bg-white px-4 py-2 text-xs"
              />
              <button
                type="button"
                disabled={running}
                onClick={() => sendVoiceTurn()}
                className="rounded-full bg-purple-700 px-4 py-2 text-xs font-bold text-white"
              >
                Send (1 cr)
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Saved Outputs for This Studio */}
      <div className="space-y-3">
        <h3 className="text-lg font-black">Saved {activeStudio.name} Deliverables ({clientAssets.length})</h3>
        {clientAssets.length === 0 ? (
          <p className="text-sm text-slate-500">No items generated in this studio yet for {activeClient.name}.</p>
        ) : (
          <div className="space-y-4">
            {clientAssets.map((asset) => (
              <div key={asset.id} className="rounded-3xl border border-purple-200 bg-white p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-extrabold text-sm">{asset.title}</h4>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(asset.content);
                      setCopiedId(asset.id);
                      setTimeout(() => setCopiedId(""), 1600);
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-purple-200 px-3 py-1 text-xs font-bold text-purple-800"
                  >
                    {copiedId === asset.id ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    {copiedId === asset.id ? "Copied" : "Copy"}
                  </button>
                </div>

                {asset.imageUrl && (
                  <div className="space-y-2">
                    <img
                      src={asset.imageUrl}
                      alt={asset.title}
                      className="max-h-96 rounded-2xl border border-slate-200 object-cover"
                    />
                    <a
                      href="https://www.photopea.com/"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-sky-300 bg-sky-50 px-3.5 py-1.5 text-xs font-bold text-sky-900 hover:bg-sky-100"
                    >
                      Edit Creative in Photopea (Free Web Editor) <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}

                {asset.studio === "website" ? (
                  <div className="rounded-2xl bg-purple-50 p-4 space-y-2 text-xs">
                    <p className="font-bold text-purple-900">Published automatically to live client landing page:</p>
                    <Link
                      href={`/p/${activeClient.publicSlug}`}
                      prefetch={false}
                      target="_blank"
                      className="inline-flex items-center gap-1 font-extrabold text-purple-700 underline"
                    >
                      /p/{activeClient.publicSlug} <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>
                ) : (
                  <FormattedDeliverable text={asset.content} />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
