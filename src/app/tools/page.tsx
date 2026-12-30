import Link from "next/link";
import { Calculator, MessageCircle, QrCode, FileText, TrendingUp, Link2 } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const FREE_TOOLS = [
  {
    href: "/tools/what-to-charge",
    title: "What should I charge?",
    desc: "Rupee hourly & monthly retainer calculator (Low / Fair / Strong) with shareable rate card.",
    icon: Calculator,
  },
  {
    href: "/tools/whatsapp-link",
    title: "WhatsApp link & QR",
    desc: "+91 wa.me link generator with English, Hindi & Hinglish presets + PNG/SVG QR.",
    icon: MessageCircle,
  },
  {
    href: "/tools/qr-code",
    title: "QR code maker",
    desc: "Generate Link, UPI payment, Wi-Fi, Contact vCard, or Text QR with contrast safety.",
    icon: QrCode,
  },
  {
    href: "/tools/gst-invoice",
    title: "GST invoice maker",
    desc: "1-page printable Indian GST invoice with CGST/SGST vs IGST, HSN/SAC & UPI QR.",
    icon: FileText,
  },
  {
    href: "/tools/ad-budget",
    title: "Ad budget calculator",
    desc: "Calculate required monthly spend, max CPL ceiling & close-rate sensitivity.",
    icon: TrendingUp,
  },
  {
    href: "/tools/campaign-link",
    title: "Campaign UTM links",
    desc: "Build clean UTM links for Ads, WhatsApp & QR posters + Google Sheet copy row.",
    icon: Link2,
  },
];

export default function ToolsHubPage() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 pt-32 pb-20 space-y-10">
        <div className="max-w-2xl space-y-3">
          <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
            100% Free · No Signup Required · Runs in Browser
          </span>
          <h1 className="text-4xl font-black tracking-tight">
            Free agency &amp; local business toolkit.
          </h1>
          <p className="text-slate-600">
            Six fast utilities built for Indian freelancers, agencies, and SMB owners—zero paywalls, zero data uploaded.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FREE_TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.href}
                href={tool.href}
                className="group rounded-3xl border border-purple-200 bg-white p-6 hover:border-purple-600 hover:shadow-lg transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-purple-100 text-purple-700 group-hover:bg-purple-600 group-hover:text-white transition">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="mt-4 text-xl font-black">{tool.title}</h2>
                  <p className="mt-2 text-sm text-slate-600">{tool.desc}</p>
                </div>
                <span className="mt-6 text-xs font-extrabold text-purple-700">Open tool →</span>
              </Link>
            );
          })}
        </div>
      </main>
      <Footer />
    </div>
  );
}
