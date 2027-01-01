import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

/**
 * Every crawler — search and AI alike (Googlebot, Bingbot, OAI-SearchBot,
 * GPTBot, ClaudeBot, PerplexityBot) — gets the public site on purpose: this is
 * a portfolio, and being found and cited is the point.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/dashboard", "/api/"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
