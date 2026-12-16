import type { MetadataRoute } from "next";
import { products } from "@/lib/data";
import { getAllPosts } from "@/lib/blog";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: { path: string; priority: number; changeFrequency: "weekly" | "monthly" | "yearly" }[] = [
    { path: "", priority: 1, changeFrequency: "weekly" },
    { path: "/services", priority: 0.9, changeFrequency: "monthly" },
    { path: "/bundles", priority: 0.9, changeFrequency: "monthly" },
    { path: "/book", priority: 0.8, changeFrequency: "monthly" },
    { path: "/shop", priority: 0.8, changeFrequency: "weekly" },
    { path: "/contact", priority: 0.8, changeFrequency: "yearly" },
    { path: "/faq", priority: 0.7, changeFrequency: "monthly" },
    { path: "/gallery", priority: 0.7, changeFrequency: "weekly" },
    { path: "/about", priority: 0.6, changeFrequency: "yearly" },
    { path: "/blog", priority: 0.6, changeFrequency: "weekly" },
    { path: "/privacy", priority: 0.2, changeFrequency: "yearly" },
    { path: "/terms", priority: 0.2, changeFrequency: "yearly" },
  ];
  return [
    ...pages.map((p) => ({ url: `${siteUrl}${p.path}`, priority: p.priority, changeFrequency: p.changeFrequency })),
    ...products.map((p) => ({ url: `${siteUrl}/shop/${p.slug}`, priority: 0.6, changeFrequency: "monthly" as const })),
    ...getAllPosts().map((p) => ({ url: `${siteUrl}/blog/${p.slug}`, lastModified: new Date(p.date), priority: 0.5, changeFrequency: "yearly" as const })),
  ];
}
