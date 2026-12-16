import type { Metadata } from "next";
import Link from "next/link";
import { getDataProvider } from "@/lib/providers";
import { publishPostAction } from "@/lib/actions/admin";
import { AdminTable } from "@/components/admin-table";

export const metadata: Metadata = { title: "Blog Admin", robots: { index: false } };

export default async function AdminBlogPage() {
  const posts = await getDataProvider().blog.list();
  const order = { review: 0, draft: 1, scheduled: 2, published: 3 } as Record<string, number>;
  posts.sort((a, b) => (order[a.status] ?? 9) - (order[b.status] ?? 9));
  return (
    <div className="container-shell py-14 sm:py-20">
      <p className="eyebrow">Blog</p>
      <h1 className="section-title mt-4">Posts & agent drafts</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-espresso/70">Agents can create drafts and move them to review through the agent API. Only staff can publish.</p>
      <AdminTable headers={["Title", "Status", "Source", "Date", ""]} empty={!posts.length}>
        {posts.map((p) => (
          <tr key={p.slug} className="border-t border-espresso/10 align-top">
            <td className="px-5 py-4"><div className="font-medium">{p.title}</div><div className="text-xs text-espresso/60">{p.excerpt}</div></td>
            <td className="px-5 py-4">{p.status}</td>
            <td className="px-5 py-4">{p.source || "human"}</td>
            <td className="px-5 py-4 whitespace-nowrap">{p.date}</td>
            <td className="px-5 py-4">
              {p.status === "published" ? (
                <Link href={`/blog/${p.slug}`} className="text-xs font-semibold text-clay underline">View</Link>
              ) : (
                <form action={publishPostAction}><input type="hidden" name="slug" value={p.slug} /><button className="text-xs font-semibold text-clay underline" type="submit">Publish</button></form>
              )}
            </td>
          </tr>
        ))}
      </AdminTable>
    </div>
  );
}
