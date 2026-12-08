import type { MetadataRoute } from "next";
import { products } from "@/lib/data";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://katieshairboutique.com";
  const staticRoutes = ["", "/services", "/bundles", "/book", "/shop", "/gallery", "/blog", "/about", "/contact", "/login", "/signup", "/privacy", "/terms"].map((p) => ({
    url: `${base}${p}`,
    lastModified: new Date(),
  }));
  const productRoutes = products.map((p) => ({ url: `${base}/shop/${p.slug}`, lastModified: new Date() }));
  return [...staticRoutes, ...productRoutes];
}
