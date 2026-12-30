import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/welcome", "/pricing", "/tools", "/designs", "/made", "/learn", "/contact", "/terms", "/privacy", "/refund"],
        disallow: ["/app", "/api", "/portal"],
      },
    ],
    sitemap: "https://digitalmasw.com/sitemap.xml",
  };
}
