import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main className="mx-auto max-w-3xl px-6 pt-32 pb-20 space-y-5 text-sm leading-relaxed text-slate-700">
        <h1 className="text-3xl font-black text-[#180b29]">Terms of Service</h1>
        <p className="text-xs text-slate-400">Effective Date: 29 December 2026</p>
        <p>
          DigitalMasW Agency OS provides AI-assisted marketing, client workspace management, hosted landing pages, CRM pipelines, and automation workflows for freelancers and agencies.
        </p>
        <h2 className="text-lg font-bold text-[#180b29]">1. Credits &amp; Rollover</h2>
        <p>
          Estimated or maximum credit usage is shown prior to running any AI generation. Credits are reserved on start and automatically refunded if an AI provider fails. Unused credits remain in your wallet permanently, even after cancelling a monthly plan.
        </p>
        <h2 className="text-lg font-bold text-[#180b29]">2. Acceptable Use &amp; Governing Law</h2>
        <p>
          Users are responsible for reviewing AI-generated ad copy, invoices, and client messages before publication. Disputes are governed by applicable laws of India.
        </p>
      </main>
      <Footer />
    </div>
  );
}
