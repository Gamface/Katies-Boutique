import type { MetadataRoute } from "next";
import { products } from "@/lib/data";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = site.url;
  const staticRoutes = ["", "/services", "/bundles", "/book", "/shop", "/gallery", "/blog", "/about", "/contact", "/privacy", "/terms"].map((p) => ({
    url: `${base}${p}`,
    lastModified: new Date(),
  }));
  const productRoutes = products.map((p) => ({ url: `${base}/shop/${p.slug}`, lastModified: new Date() }));
  return [...staticRoutes, ...productRoutes];
}
