"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Volume2, VolumeX, Menu, X } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { isSfxEnabled, playSfx, setSfxEnabled } from "@/lib/sfx";
import type { CurrencyCode } from "@/lib/catalog";

interface NavbarProps {
  currency?: CurrencyCode;
  onCurrencyChange?: (c: CurrencyCode) => void;
}

export function Navbar({ currency = "INR", onCurrencyChange }: NavbarProps) {
  const [darkSection, setDarkSection] = useState(false);
  const [sfxOn, setSfxOn] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setSfxOn(isSfxEnabled());
    const onScroll = () => {
      // Adaptive pill style: dark translucent once scrolled past hero/savings into dark studio/retainer sections
      setDarkSection(window.scrollY > 1150 && window.scrollY < 4700);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toggleSfx = () => {
    const next = !sfxOn;
    setSfxEnabled(next);
    setSfxOn(next);
    if (next) playSfx("pop");
  };

  return (
    <header className="no-print fixed inset-x-0 top-4 z-50 px-4">
      <nav
        className={`mx-auto flex max-w-6xl items-center justify-between rounded-full border px-4 py-2.5 backdrop-blur-xl transition-colors duration-300 ${
          darkSection
            ? "border-white/15 bg-[#190b28]/85 text-white shadow-xl shadow-black/30"
            : "border-purple-200/70 bg-white/80 text-[#180b29] shadow-lg shadow-purple-900/5"
        }`}
      >
        <BrandLogo dark={darkSection} />

        <div className="hidden items-center gap-5 text-sm font-semibold lg:flex whitespace-nowrap">
          <Link href="/#savings" className="hover:text-purple-600 transition-colors">
            Savings
          </Link>
          <Link href="/#how-it-works" className="hover:text-purple-600 transition-colors">
            How it works
          </Link>
          <Link href="/#studio" className="hover:text-purple-600 transition-colors">
            Studio
          </Link>
          <Link href="/tools" className="hover:text-purple-600 transition-colors">
            Free tools
          </Link>
          <Link href="/pricing" className="hover:text-purple-600 transition-colors">
            Pricing
          </Link>
        </div>

        <div className="hidden items-center gap-2 lg:flex whitespace-nowrap">
          {onCurrencyChange && (
            <button
              type="button"
              onClick={() => {
                playSfx("click");
                onCurrencyChange(currency === "INR" ? "USD" : "INR");
              }}
              className={`rounded-full px-2.5 py-1 text-xs font-bold border transition ${
                darkSection
                  ? "border-white/20 text-purple-200 hover:bg-white/10"
                  : "border-purple-200 text-purple-800 hover:bg-purple-50"
              }`}
              title="Toggle currency"
            >
              {currency === "INR" ? "₹ INR" : "$ USD"}
            </button>
          )}
          <button
            type="button"
            onClick={toggleSfx}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
              darkSection ? "text-purple-200 hover:bg-white/10" : "text-slate-600 hover:bg-purple-50"
            }`}
            title="Toggle UI sound effects"
          >
            {sfxOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            <span>{sfxOn ? "SFX on" : "SFX off"}</span>
          </button>
          <Link
            href="/login"
            className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
              darkSection ? "text-white hover:bg-white/10" : "text-[#180b29] hover:bg-purple-50"
            }`}
          >
            Sign in
          </Link>
          <Link
            href="/login?plan=discovery"
            onClick={() => playSfx("click")}
            className="glossy-btn rounded-full px-4 py-1.5 text-sm font-bold text-white"
          >
            Start free →
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          className="rounded-full p-2 lg:hidden"
          aria-label="Toggle Menu"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {menuOpen && (
        <div className="mx-auto mt-2 max-w-6xl rounded-3xl border border-purple-200 bg-white p-4 shadow-xl lg:hidden">
          <div className="flex flex-col gap-3 text-sm font-semibold text-[#180b29]">
            <Link href="/#savings" onClick={() => setMenuOpen(false)}>Savings</Link>
            <Link href="/#how-it-works" onClick={() => setMenuOpen(false)}>How it works</Link>
            <Link href="/#studio" onClick={() => setMenuOpen(false)}>Studio</Link>
            <Link href="/tools" onClick={() => setMenuOpen(false)}>Free tools</Link>
            <Link href="/designs" onClick={() => setMenuOpen(false)}>Design templates</Link>
            <Link href="/made" onClick={() => setMenuOpen(false)}>AI films</Link>
            <Link href="/pricing" onClick={() => setMenuOpen(false)}>Pricing</Link>
            <Link href="/learn" onClick={() => setMenuOpen(false)}>Academy</Link>
            <hr className="border-purple-100" />
            <div className="flex items-center gap-2">
              <Link href="/login" className="flex-1 rounded-full border border-purple-200 py-2 text-center">
                Sign in
              </Link>
              <Link href="/login?plan=discovery" className="glossy-btn flex-1 rounded-full py-2 text-center text-white">
                Start free →
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
