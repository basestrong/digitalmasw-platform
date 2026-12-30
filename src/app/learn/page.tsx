"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Circle, GraduationCap } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ACADEMY_LESSONS } from "@/lib/catalog";

export default function LearnPage() {
  const [completed, setCompleted] = useState<string[]>([]);
  const [trackFilter, setTrackFilter] = useState("All");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    fetch("/api/academy")
      .then((r) => r.json())
      .then((d: { completedLessonIds?: string[] }) => {
        if (d.completedLessonIds) setCompleted(d.completedLessonIds);
      })
      .catch(() => undefined);
  }, []);

  const tracks = ["All", ...Array.from(new Set(ACADEMY_LESSONS.map((l) => l.track)))];
  const visible =
    trackFilter === "All"
      ? ACADEMY_LESSONS
      : ACADEMY_LESSONS.filter((l) => l.track === trackFilter);

  const toggleLesson = async (lessonId: string) => {
    setNotice("");
    const res = await fetch("/api/academy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lessonId }),
    });
    if (res.status === 401) {
      setCompleted((prev) =>
        prev.includes(lessonId) ? prev.filter((id) => id !== lessonId) : [...prev, lessonId]
      );
      setNotice("Saved locally in preview. Sign in to sync progress permanently to your profile.");
      return;
    }
    const data = (await res.json()) as { completedLessonIds?: string[] };
    if (data.completedLessonIds) setCompleted(data.completedLessonIds);
  };

  const progressPct = Math.round((completed.length / ACADEMY_LESSONS.length) * 100);

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main className="mx-auto max-w-5xl px-6 pt-32 pb-20 space-y-8">
        <div className="rounded-3xl bg-gradient-to-br from-[#180b29] to-purple-900 p-8 text-white flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-purple-200">
              <GraduationCap className="h-4 w-4" /> DigitalMasW Academy
            </div>
            <h1 className="text-3xl font-black">From First Client to Automated Agency</h1>
            <p className="text-sm text-purple-200/80">
              Practical playbooks covering AI Agents, Automation Workflows, Website Funnels &amp; Cybersecurity.
            </p>
          </div>
          <div className="rounded-2xl bg-white/10 p-4 min-w-[190px] text-center">
            <p className="text-xs text-purple-200">Completion Progress</p>
            <p className="text-3xl font-black text-emerald-400">{progressPct}%</p>
            <p className="text-[11px] text-purple-200">
              {completed.length} / {ACADEMY_LESSONS.length} modules done
            </p>
          </div>
        </div>

        {notice && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900">
            {notice}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {tracks.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTrackFilter(t)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                trackFilter === t
                  ? "bg-purple-600 text-white"
                  : "bg-purple-50 text-purple-900 hover:bg-purple-100"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {visible.map((lesson) => {
            const done = completed.includes(lesson.id);
            return (
              <div
                key={lesson.id}
                className={`rounded-3xl border p-6 transition ${
                  done ? "border-emerald-300 bg-emerald-50/40" : "border-purple-200 bg-white"
                }`}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold">
                      <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-purple-800">
                        {lesson.track}
                      </span>
                      <span className="text-slate-400">{lesson.duration}</span>
                    </div>
                    <h2 className="text-xl font-black">{lesson.title}</h2>
                    <p className="text-sm text-slate-600">{lesson.summary}</p>
                    <ul className="space-y-1.5 pt-2">
                      {lesson.actionChecklist.map((step) => (
                        <li key={step} className="text-xs font-medium text-slate-700">
                          • {step}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleLesson(lesson.id)}
                    className={`shrink-0 inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition ${
                      done
                        ? "bg-emerald-600 text-white"
                        : "border border-purple-300 text-purple-900 hover:bg-purple-50"
                    }`}
                  >
                    {done ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
                    {done ? "Completed" : "Mark complete"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="text-center pt-4">
          <Link href="/app/studio" className="glossy-btn inline-block rounded-full px-7 py-3 text-sm font-extrabold text-white">
            Apply in DigitalMasW Studio →
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
