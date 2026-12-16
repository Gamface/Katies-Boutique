import type { Metadata } from "next";
import { site } from "@/lib/site";

/** Page metadata with a self-referencing canonical and matching Open Graph tags. */
export function pageMeta({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path || "/" },
    openGraph: { title: `${title} | ${site.shortName}`, description, url: path || "/", siteName: site.name, locale: "en_US", type: "website", images: [{ url: "/images/katies-logo.png", alt: `${site.name} logo` }] },
  };
}
