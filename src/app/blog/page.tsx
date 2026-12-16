import Link from "next/link";
import { getAllPosts } from "@/lib/blog";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Haircare Blog: Sew-In, Braid & Silk Press Tips",
  description: "Healthy-hair tips from the chair at Katie's Hair Boutique in Rochester, NY: making sew-ins last, braid prep, silk press care and choosing hair bundles.",
  path: "/blog",
});

export default function BlogPage() {
  const posts = getAllPosts();
  return (
    <div className="container-shell py-14 sm:py-20">
      <p className="eyebrow">Healthy Hair Blog</p>
      <h1 className="section-title mt-4">Tips from the chair.</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-espresso/70">Healthy-hair guidance, style prep, and local Rochester updates.</p>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {posts.map((post) => (
          <article key={post.slug} className="card p-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-clay">{post.date} • {post.author}</p>
            <h2 className="mt-3 font-display text-3xl text-espresso">{post.title}</h2>
            <p className="mt-3 text-sm leading-7 text-espresso/70">{post.excerpt}</p>
            <Link href={`/blog/${post.slug}`} className="mt-5 inline-block text-sm font-semibold text-clay underline">Read post →</Link>
          </article>
        ))}
      </div>
    </div>
  );
}
