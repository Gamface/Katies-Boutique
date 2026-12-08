import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { getAllPosts, getPostBySlug } from "@/lib/blog-data";

export const revalidate = 300;

export async function generateStaticParams() {
  return (await getAllPosts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const params = await props.params;
  const post = await getPostBySlug(params.slug);
  return post ? { title: post.title, description: post.excerpt } : {};
}

export default async function BlogPostPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const post = await getPostBySlug(params.slug);
  if (!post) return notFound();
  return (
    <div className="container-shell py-14 sm:py-20">
      <div className="mx-auto max-w-3xl">
        <Link href="/blog" className="text-sm font-medium text-clay hover:text-gold">← Back to blog</Link>
        <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-clay">{post.date} • {post.author}</p>
        <h1 className="mt-3 font-display text-4xl leading-tight text-espresso sm:text-5xl">{post.title}</h1>
        <p className="mt-5 text-lg leading-8 text-espresso/75">{post.excerpt}</p>
        <article className="mt-10 space-y-5 text-base leading-8 text-espresso/80">
          {post.body.map((para, i) => <p key={i}>{para}</p>)}
        </article>
        <div className="mt-12 rounded-2xl border border-gold/20 bg-gold/10 p-6">
          <h2 className="font-display text-2xl text-espresso">Ready for your next look?</h2>
          <p className="mt-2 text-sm leading-7 text-espresso/75">Book your chair or stop by for stylist-guided product matching.</p>
          <div className="mt-4 flex gap-3"><Link href="/book" className="btn-primary">Book Your Chair</Link><Link href="/shop" className="btn-outline">Shop Supplies</Link></div>
        </div>
      </div>
    </div>
  );
}
