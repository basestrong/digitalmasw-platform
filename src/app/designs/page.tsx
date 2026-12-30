import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { DESIGN_FORMATS, TRADES } from "@/lib/catalog";

export default function DesignsIndexPage() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 pt-32 pb-20 space-y-10">
        <div className="max-w-2xl space-y-3">
          <span className="inline-block rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-800">
            {TRADES.length * DESIGN_FORMATS.length} Ready-to-Customize Marketing Templates
          </span>
          <h1 className="text-4xl font-black tracking-tight">
            Ad, poster &amp; social templates for every local business.
          </h1>
          <p className="text-slate-600">
            Pick a trade and format below to inspect proven dimensions, headline formulas, and launch your customized creative in DigitalMasW.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {TRADES.map((trade) => (
            <Link
              key={trade.slug}
              href={`/designs/${trade.slug}`}
              className="group rounded-3xl border border-purple-200 bg-white p-6 shadow-xs hover:border-purple-500 hover:shadow-lg transition"
            >
              <div className={`h-2 w-16 rounded-full bg-gradient-to-r ${trade.accent}`} />
              <h2 className="mt-4 text-xl font-black text-[#180b29] group-hover:text-purple-700">
                {trade.name}
              </h2>
              <p className="mt-1 text-xs font-semibold text-purple-700">
                Featured Offer: {trade.sampleOffer}
              </p>
              <p className="mt-2 text-xs text-slate-500">
                8 formats · Ad, IG Post, Story/Reel, Poster, WhatsApp Status, GBP, Slide, Festival
              </p>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
