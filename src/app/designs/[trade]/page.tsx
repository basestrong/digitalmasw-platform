import Link from "next/link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { DESIGN_FORMATS, TRADES } from "@/lib/catalog";

export function generateStaticParams() {
  return TRADES.map((t) => ({ trade: t.slug }));
}

export default async function TradeDesignsPage({
  params,
}: {
  params: Promise<{ trade: string }>;
}) {
  const { trade: tradeSlug } = await params;
  const trade = TRADES.find((t) => t.slug === tradeSlug);
  if (!trade) notFound();

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 pt-32 pb-20 space-y-10">
        <div className="space-y-3">
          <Link href="/designs" className="text-xs font-bold text-purple-700 hover:underline">
            ← All 12 local business trades
          </Link>
          <h1 className="text-4xl font-black tracking-tight">{trade.name} Templates</h1>
          <p className="text-slate-600">
            Target audience: {trade.audience} · Proven front-end offer: <strong>{trade.sampleOffer}</strong>
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {DESIGN_FORMATS.map((fmt) => (
            <Link
              key={fmt.slug}
              href={`/designs/${trade.slug}/${fmt.slug}`}
              className="rounded-3xl border border-purple-200 p-5 hover:border-purple-600 hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-[11px] font-bold text-purple-800">
                  {fmt.dimensions}
                </span>
                <h2 className="mt-3 text-lg font-extrabold">{fmt.name}</h2>
                <p className="mt-1 text-xs text-slate-500">{fmt.channel}</p>
              </div>
              <span className="mt-5 text-xs font-bold text-purple-700">Open template →</span>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
