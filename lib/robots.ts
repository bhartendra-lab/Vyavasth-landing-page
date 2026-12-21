// lib/robots.ts, PURE. robots.txt rules by request host, so one build is
// crawlable on vyavasth.in and closed on dev.vyavasth.in. The matching
// X-Robots-Tag header is set in next.config.ts and public/_headers.
import type { MetadataRoute } from "next";

export const isDevHost = (host: string | null | undefined): boolean =>
  (host ?? "").toLowerCase().startsWith("dev.");

export function robotsFor(host: string | null | undefined): MetadataRoute.Robots {
  if (isDevHost(host)) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/"],
    },
    sitemap: "https://vyavasth.in/sitemap.xml",
    host: "https://vyavasth.in",
  };
}
