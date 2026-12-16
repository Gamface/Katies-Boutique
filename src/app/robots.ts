import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

const privatePaths = ["/admin", "/account", "/api/", "/login", "/signup", "/review"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: privatePaths },
      // Named so answer engines can quote the site. Cloudflare's "Block AI bots" setting overrides this; leave it off.
      { userAgent: ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "PerplexityBot", "Google-Extended", "Applebot-Extended"], allow: "/", disallow: privatePaths },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
