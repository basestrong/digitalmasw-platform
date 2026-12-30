import Link from "next/link";
import { BrandLogo } from "./BrandLogo";

export function Footer() {
  return (
    <footer className="no-print bg-[#140822] text-purple-200/80 border-t border-white/10">
      <div className="mx-auto max-w-6xl px-6 py-14">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          <div className="max-w-sm space-y-3">
            <BrandLogo dark />
            <p className="text-sm leading-relaxed text-purple-200/70">
              AI marketing & automation operating system built for DigitalMasW agencies, freelancers, and local businesses.
            </p>
            <p className="text-xs text-purple-300/60">
              Illustrative demo screens use sample client data. Automated Meta ad publishing & live carrier calling are configurable adapters. Support: team@digitalmasw.com
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-3">
            <div className="space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-white">Platform</p>
              <ul className="space-y-2">
                <li><Link href="/made" className="hover:text-white">Our films</Link></li>
                <li><Link href="/designs" className="hover:text-white">Designs (96)</Link></li>
                <li><Link href="/tools" className="hover:text-white">Free tools (6)</Link></li>
                <li><Link href="/learn" className="hover:text-white">Academy</Link></li>
              </ul>
            </div>
            <div className="space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-white">Product</p>
              <ul className="space-y-2">
                <li><Link href="/pricing" className="hover:text-white">Pricing</Link></li>
                <li><Link href="/login" className="hover:text-white">Sign in</Link></li>
                <li><Link href="/app" className="hover:text-white">Workspace App</Link></li>
                <li><Link href="/contact" className="hover:text-white">Contact</Link></li>
              </ul>
            </div>
            <div className="space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-white">Legal</p>
              <ul className="space-y-2">
                <li><Link href="/terms" className="hover:text-white">Terms</Link></li>
                <li><Link href="/privacy" className="hover:text-white">Privacy (DPDP)</Link></li>
                <li><Link href="/refund" className="hover:text-white">Refunds</Link></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-purple-300/60 sm:flex-row sm:items-center">
          <span>© {new Date().getFullYear()} DigitalMasW · All rights reserved.</span>
          <span>100 free credits · Credits never expire · GST-ready billing</span>
        </div>
      </div>
    </footer>
  );
}
