import Link from "next/link";
import { notFound } from "next/navigation";
import { readDb } from "@/lib/store";
import { BrandLogo } from "@/components/BrandLogo";

export const dynamic = "force-dynamic";

export default async function ClientPortalPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const db = readDb();
  const client = db.clients.find((c) => c.portalToken === token);
  if (!client) notFound();

  const leads = db.leads.filter((l) => l.clientId === client.id);
  const booked = leads.filter((l) => l.stage === "booked" || l.stage === "won").length;
  const assets = db.assets.filter((a) => a.clientId === client.id);
  const invoices = db.invoices.filter((i) => i.clientId === client.id);

  return (
    <div className="min-h-screen bg-slate-50 text-[#0f172a]">
      <header className="border-b border-purple-100 bg-white px-6 py-4">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <BrandLogo />
          <div className="text-right">
            <p className="text-sm font-black">{client.name} · Client Portal</p>
            <Link href={`/p/${client.publicSlug}`} target="_blank" className="text-xs font-bold text-purple-700 hover:underline">
              Open Live Landing Page ↗
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-10 space-y-8">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-3xl border border-purple-200 bg-white p-5">
            <p className="text-xs font-bold text-slate-500">Captured Leads</p>
            <p className="mt-1 text-3xl font-black">{leads.length}</p>
            <p className="text-xs text-slate-400">Starting baseline: {client.baselineEnquiries}/mo</p>
          </div>
          <div className="rounded-3xl border border-purple-200 bg-white p-5">
            <p className="text-xs font-bold text-slate-500">Booked / Won</p>
            <p className="mt-1 text-3xl font-black text-emerald-600">{booked}</p>
            <p className="text-xs text-slate-400">Starting baseline: {client.baselineBookings}/mo</p>
          </div>
          <div className="rounded-3xl border border-purple-200 bg-white p-5">
            <p className="text-xs font-bold text-slate-500">Campaign Deliverables</p>
            <p className="mt-1 text-3xl font-black">{assets.length}</p>
            <p className="text-xs text-slate-400">Read-only transparent report</p>
          </div>
        </div>

        <section className="rounded-3xl border border-purple-200 bg-white p-6 space-y-3">
          <h2 className="text-lg font-black">Recent Enquiries</h2>
          {leads.length === 0 ? (
            <p className="text-xs text-slate-500">No enquiries captured yet.</p>
          ) : (
            <div className="divide-y divide-slate-100 text-sm">
              {leads.map((l) => (
                <div key={l.id} className="py-3 flex items-center justify-between">
                  <div>
                    <p className="font-bold">{l.name}</p>
                    <p className="text-xs text-slate-500">{l.message || l.source}</p>
                  </div>
                  <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-bold uppercase text-purple-900">
                    {l.stage}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-3xl border border-purple-200 bg-white p-6 space-y-3">
          <h2 className="text-lg font-black">Deliverables &amp; Invoices</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {assets.map((a) => (
              <div key={a.id} className="rounded-2xl border border-purple-100 p-4">
                <span className="text-[10px] font-bold uppercase text-purple-700">{a.studio}</span>
                <p className="font-bold text-sm mt-1">{a.title}</p>
              </div>
            ))}
          </div>
          {invoices.length > 0 && (
            <div className="pt-3 border-t border-slate-100 space-y-2">
              {invoices.map((inv) => (
                <div key={inv.id} className="flex justify-between text-xs">
                  <span className="font-bold">{inv.invoiceNumber} · ₹{inv.amountInr.toLocaleString("en-IN")} + {inv.gstRate}% GST</span>
                  <span className="uppercase font-bold text-emerald-700">{inv.status}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
