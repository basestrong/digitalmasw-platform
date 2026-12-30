import { notFound } from "next/navigation";
import { readDb } from "@/lib/store";
import { PublicClientLanding } from "@/components/PublicClientLanding";

export const dynamic = "force-dynamic";

export default async function ClientPublicPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = readDb();
  const client = db.clients.find((c) => c.publicSlug === slug);
  if (!client) notFound();

  const latestWebsite = db.assets.find(
    (a) => a.clientId === client.id && a.studio === "website"
  );

  let parsed = {
    headline: `${client.name}: ${client.offer}`,
    subheadline: `Serving ${client.city || "local customers"} with trusted ${client.trade.toLowerCase()} care.`,
    ctaText: "Claim Offer & Book Slot",
    highlights: [
      `Dedicated ${client.trade} specialists`,
      "Transparent pricing & quick scheduling",
      "Instant WhatsApp confirmation",
    ],
    faqs: [
      { q: "How do I book?", a: "Fill out the short form on this page and we will confirm your preferred slot." },
      { q: "What is included in this offer?", a: client.offer },
    ],
  };

  if (latestWebsite) {
    try {
      const json = JSON.parse(latestWebsite.content) as Partial<typeof parsed>;
      if (json.headline) parsed = { ...parsed, ...json };
    } catch {
      // keep default
    }
  }

  return (
    <PublicClientLanding
      slug={client.publicSlug}
      clientName={client.name}
      trade={client.trade}
      city={client.city}
      offer={client.offer}
      content={parsed}
    />
  );
}
