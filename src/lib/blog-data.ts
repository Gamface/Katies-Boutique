import "server-only";
import { seedPosts } from "@/lib/blog";
import { getDataProvider } from "@/lib/providers";

/** Published posts from the active provider; falls back to seed posts if the DB is unreachable. */
export async function getAllPosts() {
  try {
    return await getDataProvider().blog.listPublished();
  } catch (err) {
    console.error("[blog] falling back to seed posts", err);
    return seedPosts.filter((p) => p.status === "published");
  }
}

export async function getPostBySlug(slug: string) {
  try {
    return await getDataProvider().blog.getBySlug(slug);
  } catch (err) {
    console.error("[blog] falling back to seed posts", err);
    return seedPosts.find((p) => p.slug === slug && p.status === "published") ?? null;
  }
}
