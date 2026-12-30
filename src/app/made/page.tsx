import Link from "next/link";
import { Play } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MADE_FILMS } from "@/lib/catalog";

export default function MadeIndexPage() {
  return (
    <div className="min-h-screen bg-[#140822] text-white">
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 pt-32 pb-20 space-y-10">
        <div className="max-w-2xl space-y-3">
          <span className="inline-block rounded-full bg-fuchsia-500/20 px-3 py-1 text-xs font-bold text-fuchsia-300">
            10 Open-Book AI Ad Films &amp; Prompt Recipes
          </span>
          <h1 className="text-4xl font-black tracking-tight">See how we made these.</h1>
          <p className="text-purple-200/80">
            Every film opens its full stack and copyable prompts so your agency can recreate viral local reels in minutes.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {MADE_FILMS.map((film) => (
            <Link
              key={film.slug}
              href={`/made/${film.slug}`}
              className="group rounded-3xl border border-white/10 bg-white/5 p-6 hover:border-fuchsia-400/60 hover:bg-white/10 transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-purple-200">
                  <span className="inline-flex items-center gap-1.5 font-bold text-fuchsia-300">
                    <Play className="h-3.5 w-3.5 fill-current" /> Recipe
                  </span>
                  <span className="font-mono">{film.duration}</span>
                </div>
                <h2 className="mt-4 text-xl font-black group-hover:text-fuchsia-200">
                  {film.title}
                </h2>
                <p className="mt-2 text-sm text-purple-200/75">{film.theme}</p>
              </div>
              <div className="mt-5 flex flex-wrap gap-1.5">
                {film.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-purple-200"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
