"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Sparkles } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const planParam = params.get("plan");
  const modeParam = params.get("mode");
  const nextParam = params.get("next") || "/app";

  const [isSignup, setIsSignup] = useState(
    modeParam === "signup" || Boolean(planParam)
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (typeof navigator !== "undefined" && navigator.doNotTrack === "1") return;
    const src = params.get("utm_source") || params.get("ref");
    if (src) {
      document.cookie = `digitalmasw_src=${encodeURIComponent(src.slice(0, 40))}; max-age=${60 * 60 * 24 * 30}; path=/; SameSite=Lax`;
    }
  }, [params]);

  const planBanner =
    planParam === "pro"
      ? "Selected plan: Agency (₹4,999/mo · 2,000 credits) — start with 100 free trial credits first."
      : planParam === "discovery"
      ? "Selected plan: Discovery (₹799/mo · 300 credits) — start with 100 free trial credits first."
      : null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: isSignup ? "signup" : "login",
          name,
          email,
          password,
          inviteCode,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setError(data.error || "Could not sign in.");
        setLoading(false);
        return;
      }
      router.push(nextParam);
      router.refresh();
    } catch {
      setError("Network error while signing in.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-gradient-to-br from-[#fdf2f8] via-[#f5f3ff] to-[#ede9fe]">
      {/* Left Brand Column */}
      <div className="hidden lg:flex lg:col-span-6 flex-col justify-between bg-[#140822] p-12 text-white relative overflow-hidden">
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-purple-600/30 blur-3xl" />
        <BrandLogo dark />
        <div className="space-y-5 max-w-md relative">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold text-purple-200">
            <Sparkles className="h-3.5 w-3.5 text-fuchsia-300" />
            DigitalMasW Agency OS · Cloud Workspace
          </div>
          <h1 className="text-4xl font-black leading-tight">
            One workspace for every client, campaign &amp; lead.
          </h1>
          <p className="text-sm text-purple-200/80 leading-relaxed">
            Research local competitors, launch ads, host live landing pages, test voice receptionists, and automate WhatsApp/email lead follow-ups in plain English.
          </p>
        </div>
        <p className="text-xs text-purple-300/60">
          Need help? Reach us at team@digitalmasw.com
        </p>
      </div>

      {/* Right Auth Card */}
      <div className="lg:col-span-6 flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-3xl border border-purple-200 bg-white p-8 shadow-xl shadow-purple-900/10 space-y-6">
          <div className="flex items-center justify-between lg:hidden">
            <BrandLogo />
            <Link href="/" className="text-xs font-bold text-purple-700">← Home</Link>
          </div>

          {planBanner && (
            <div className="rounded-2xl border border-purple-200 bg-purple-50 px-4 py-3 text-xs font-semibold text-purple-900">
              {planBanner}
            </div>
          )}

          <div>
            <h2 className="text-2xl font-black text-[#180b29]">
              {isSignup ? "Create your free workspace" : "Sign in to DigitalMasW"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {isSignup
                ? "Enter your workspace invite code to register."
                : "Enter your DigitalMasW email and password."}
            </p>
          </div>

          {error && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={submit} className="space-y-4">
            {isSignup && (
              <>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Your name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Jagatjit Barik"
                    className="w-full rounded-2xl border border-purple-200 px-4 py-2.5 text-sm outline-none focus:border-purple-600"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Workspace Invite Code</label>
                  <input
                    type="text"
                    value={inviteCode}
                    onChange={(e) => setInviteCode(e.target.value)}
                    placeholder="Enter invite code"
                    className="w-full rounded-2xl border border-purple-200 px-4 py-2.5 text-sm outline-none focus:border-purple-600"
                  />
                </div>
              </>
            )}

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@digitalmasw.com"
                className="w-full rounded-2xl border border-purple-200 px-4 py-2.5 text-sm outline-none focus:border-purple-600"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">
                Password {isSignup && <span className="font-normal text-slate-400">(min 8 chars)</span>}
              </label>
              <div className="relative">
                <input
                  type={showPw ? "text" : "password"}
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-2xl border border-purple-200 px-4 py-2.5 pr-11 text-sm outline-none focus:border-purple-600"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700"
                  aria-label="Show password"
                >
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="glossy-btn w-full rounded-full py-3 text-sm font-extrabold text-white disabled:opacity-60"
            >
              {loading
                ? "Please wait..."
                : isSignup
                ? "Create account & get 100 credits →"
                : "Sign in →"}
            </button>
          </form>

          <div className="flex items-center justify-between text-xs text-slate-500 pt-2">
            <button
              type="button"
              onClick={() => {
                setIsSignup((v) => !v);
                setError("");
              }}
              className="font-bold text-purple-700 hover:underline"
            >
              {isSignup ? "Already have an account? Sign in" : "Have an invite code? Create account"}
            </button>
            <Link href="/contact" className="hover:underline">
              Help
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
