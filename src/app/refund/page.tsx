import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function RefundPage() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main className="mx-auto max-w-3xl px-6 pt-32 pb-20 space-y-5 text-sm leading-relaxed text-slate-700">
        <h1 className="text-3xl font-black text-[#180b29]">Cancellation &amp; Refund Policy</h1>
        <p>
          Monthly subscriptions may be cancelled at any time before the next renewal date; access continues until the end of the current billing period, and unused credits remain in your wallet forever.
        </p>
        <p>
          Because AI compute credits are provisioned immediately upon billing, completed monthly charges are non-refundable except in cases of duplicate billing or verified credit non-delivery, which are resolved within 7 business days via team@digitalmasw.com.
        </p>
      </main>
      <Footer />
    </div>
  );
}
