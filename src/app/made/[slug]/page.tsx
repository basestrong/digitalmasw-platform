import Link from "next/link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MADE_FILMS } from "@/lib/catalog";

export function generateStaticParams() {
  return MADE_FILMS.map((f) => ({ slug: f.slug }));
}

export default async function MadeDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const film = MADE_FILMS.find((f) => f.slug === slug);
  if (!film) notFound();

  return (
    <div className="min-h-screen bg-[#0b1220] text-white">
      <Navbar />
      <main className="mx-auto max-w-4xl px-6 pt-32 pb-20 space-y-10">
        <div className="space-y-3">
          <Link href="/made" className="text-xs font-bold text-fuchsia-300 hover:underline">
            ← All 10 AI films
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-4xl font-black">{film.title}</h1>
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-mono">
              {film.duration}
            </span>
          </div>
          <p className="text-purple-200/85">{film.summary}</p>
          <div className="flex flex-wrap gap-2 pt-1">
            {film.stack.map((tech) => (
              <span key={tech} className="rounded-full bg-purple-500/25 px-3 py-1 text-xs font-semibold text-purple-200">
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-extrabold">Copyable Shot &amp; Prompt Breakdown</h2>
          {film.prompts.map((p) => (
            <div key={p.step} className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-extrabold text-fuchsia-300">{p.step}</span>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-bold">
                  {p.kind}
                </span>
              </div>
              <p className="text-sm text-purple-100 font-mono leading-relaxed">{p.prompt}</p>
            </div>
          ))}
        </div>

        <div className="rounded-3xl border border-purple-400/30 bg-purple-900/40 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <p className="font-extrabold">Want to generate a custom reel storyboard for your client?</p>
            <p className="text-xs text-purple-200">Run AI Video &amp; Reel Studio inside DigitalMasW.</p>
          </div>
          <Link href="/app/studio" className="glossy-btn rounded-full px-6 py-2.5 text-sm font-bold text-white">
            Open Reel Studio →
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
