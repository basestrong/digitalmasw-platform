import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main className="mx-auto max-w-3xl px-6 pt-32 pb-20 space-y-6">
        <h1 className="text-4xl font-black">Contact DigitalMasW</h1>
        <p className="text-slate-600">
          Questions about agency onboarding, custom automations, billing, or data privacy? Reach our team directly:
        </p>
        <div className="rounded-3xl border border-purple-200 bg-purple-50/50 p-6 space-y-3 text-sm">
          <p><strong>Support Email:</strong> team@digitalmasw.com</p>
          <p><strong>Website:</strong> digitalmasw.com</p>
          <p><strong>Support Hours:</strong> Mon–Sat · 10:00 AM – 7:00 PM IST</p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
