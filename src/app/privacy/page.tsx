import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main className="mx-auto max-w-3xl px-6 pt-32 pb-20 space-y-5 text-sm leading-relaxed text-slate-700">
        <h1 className="text-3xl font-black text-[#180b29]">Privacy Policy (DPDP Act Compliant)</h1>
        <p className="text-xs text-slate-400">Effective Date: 29 December 2026</p>
        <p>
          DigitalMasW respects your privacy and complies with India&apos;s Digital Personal Data Protection (DPDP) Act 2023. Client workspaces are logically isolated by workspace membership and Row-Level Security.
        </p>
        <h2 className="text-lg font-bold text-[#180b29]">Subprocessors &amp; Cookies</h2>
        <ul className="list-disc pl-5 space-y-1">
          <li><strong>AI Processing:</strong> OpenAI API (server-side only; API keys are never exposed to client browsers).</li>
          <li><strong>Hosting &amp; Database:</strong> Vercel / Supabase (Postgres + Storage) + optional Resend &amp; Razorpay.</li>
          <li><strong>Attribution:</strong> Optional 30-day first-party source cookie that honors Do Not Track (DNT).</li>
          <li><strong>Data Deletion:</strong> Request full workspace erasure anytime via team@digitalmasw.com (completed within 90 days).</li>
        </ul>
      </main>
      <Footer />
    </div>
  );
}
