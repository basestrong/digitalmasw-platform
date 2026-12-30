import type { MetadataRoute } from "next";
import { DESIGN_FORMATS, MADE_FILMS, TRADES } from "@/lib/catalog";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const staticRoutes = [
    "",
    "/welcome",
    "/pricing",
    "/tools",
    "/tools/what-to-charge",
    "/tools/whatsapp-link",
    "/tools/qr-code",
    "/tools/gst-invoice",
    "/tools/ad-budget",
    "/tools/campaign-link",
    "/designs",
    "/made",
    "/learn",
    "/contact",
    "/terms",
    "/privacy",
    "/refund",
  ].map((p) => ({ url: `${base}${p}`, lastModified: new Date() }));

  const filmRoutes = MADE_FILMS.map((f) => ({
    url: `${base}/made/${f.slug}`,
    lastModified: new Date(),
  }));

  const designRoutes = TRADES.flatMap((t) => [
    { url: `${base}/designs/${t.slug}`, lastModified: new Date() },
    ...DESIGN_FORMATS.map((f) => ({
      url: `${base}/designs/${t.slug}/${f.slug}`,
      lastModified: new Date(),
    })),
  ]);

  return [...staticRoutes, ...filmRoutes, ...designRoutes];
}
