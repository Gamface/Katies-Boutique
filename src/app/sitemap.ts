import type { MetadataRoute } from "next";
import { getDataProvider } from "@/lib/providers";
import { site } from "@/lib/site";

// Products come from the database, which isn't reachable while the Docker image is built.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getDataProvider().products.list().catch((err) => {
    console.error("[sitemap] could not load products", err);
    return [];
  });
  const base = site.url;
  const staticRoutes = ["", "/services", "/bundles", "/book", "/shop", "/gallery", "/blog", "/about", "/contact", "/privacy", "/terms"].map((p) => ({
    url: `${base}${p}`,
    lastModified: new Date(),
  }));
  const productRoutes = products.map((p) => ({ url: `${base}/shop/${p.slug}`, lastModified: new Date() }));
  return [...staticRoutes, ...productRoutes];
}
