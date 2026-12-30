import Link from "next/link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { DESIGN_FORMATS, TRADES } from "@/lib/catalog";

export function generateStaticParams() {
  return TRADES.flatMap((t) =>
    DESIGN_FORMATS.map((f) => ({ trade: t.slug, format: f.slug }))
  );
}

export default async function TradeFormatTemplatePage({
  params,
}: {
  params: Promise<{ trade: string; format: string }>;
}) {
  const { trade: tradeSlug, format: formatSlug } = await params;
  const trade = TRADES.find((t) => t.slug === tradeSlug);
  const format = DESIGN_FORMATS.find((f) => f.slug === formatSlug);
  if (!trade || !format) notFound();

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main className="mx-auto max-w-5xl px-6 pt-32 pb-20 space-y-10">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-purple-700">
          <Link href="/designs" className="hover:underline">Designs</Link>
          <span>/</span>
          <Link href={`/designs/${trade.slug}`} className="hover:underline">{trade.name}</Link>
          <span>/</span>
          <span className="text-slate-500">{format.name}</span>
        </div>

        <div className="grid gap-8 lg:grid-cols-12 items-start">
          {/* Live Visual Mockup Preview */}
          <div className="lg:col-span-6">
            <div className={`rounded-3xl bg-gradient-to-br ${trade.accent} p-8 text-white shadow-xl space-y-5`}>
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider opacity-85">
                <span>{trade.name}</span>
                <span>{format.dimensions}</span>
              </div>
              <h2 className="text-3xl font-black leading-tight">{trade.sampleOffer}</h2>
              <p className="text-sm opacity-90">
                Built for {trade.audience}. Claim your priority booking in 30 seconds via WhatsApp or quick form.
              </p>
              <div className="inline-block rounded-full bg-white px-5 py-2.5 text-xs font-black text-[#180b29]">
                Book Now · Limited Slots
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <h1 className="text-3xl font-black tracking-tight">
              {trade.name} — {format.name}
            </h1>
            <div className="rounded-2xl border border-purple-200 bg-purple-50/70 p-5 space-y-3 text-sm">
              <p><strong>Channel:</strong> {format.channel}</p>
              <p><strong>Recommended Size:</strong> {format.dimensions}</p>
              <p><strong>Winning Copy Formula:</strong> {format.copyFormula}</p>
              <p><strong>Target Audience:</strong> {trade.audience}</p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/login?mode=signup"
                className="glossy-btn rounded-full px-6 py-3 text-sm font-extrabold text-white"
              >
                Customize with AI (Start free) →
              </Link>
              <Link
                href="/tools/whatsapp-link"
                className="rounded-full border border-purple-200 px-5 py-3 text-sm font-bold text-purple-900 hover:bg-purple-50"
              >
                Add WhatsApp Link / QR
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
