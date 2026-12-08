import { NextResponse } from "next/server";
import { limitRequest } from "@/lib/rate-limit";
import type { BlogPost } from "@/lib/blog";
import { getDataProvider } from "@/lib/providers";
import { authenticateAgent, hasScope } from "@/lib/agent-auth";

const STATUSES = ["draft", "review", "scheduled", "published"];

export async function GET(request: Request) {
  const auth = await authenticateAgent(request);
  if (!auth.ok || !hasScope(auth.key, "blog:read")) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const limited = limitRequest(request, "agent-read", 120, 60 * 60 * 1000, auth.key.id);
  if (limited) return limited;
  const status = new URL(request.url).searchParams.get("status");
  const items = await getDataProvider().blog.list(status && STATUSES.includes(status) ? { status: status as BlogPost["status"] } : {});
  return NextResponse.json({ items, count: items.length });
}

export async function POST(request: Request) {
  const auth = await authenticateAgent(request);
  if (!auth.ok || !hasScope(auth.key, "blog:write")) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const limited = limitRequest(request, "agent-write", 30, 60 * 60 * 1000, auth.key.id);
  if (limited) return limited;
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const title = String(body.title || "").trim().slice(0, 200);
  if (!title) return NextResponse.json({ error: "title is required" }, { status: 400 });
  if (!body.body && !body.content) return NextResponse.json({ error: "body (or content) is required" }, { status: 400 });
  const slug = String(body.slug || title)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 120);
  const db = getDataProvider();
  if (await db.blog.getBySlug(slug, { includeUnpublished: true })) return NextResponse.json({ error: "slug already exists" }, { status: 409 });

  const post: BlogPost = {
    slug,
    title,
    excerpt: String(body.excerpt || "").slice(0, 300),
    date: /^\d{4}-\d{2}-\d{2}$/.test(String(body.date)) ? String(body.date) : new Date().toISOString().slice(0, 10),
    author: String(body.author || "Katie's Hair Boutique").slice(0, 80),
    status: "draft", // safety: agent-created content always starts as a draft
    tags: Array.isArray(body.tags) ? body.tags.map(String).slice(0, 12) : [],
    // Accepts `body` as an array of paragraphs, or `body`/`content` as one string split on blank lines.
    body: (Array.isArray(body.body) ? body.body.map(String) : String(body.body || body.content || "").split(/\n\s*\n/))
      .map((p: string) => p.trim())
      .filter(Boolean)
      .slice(0, 60),
    source: "agent",
  };
  try {
    const created = await db.blog.create(post);
    await db.audit.log({ actorType: "agent", actorId: auth.key.id, action: "blog.create", entity: "blog_post", entityId: slug, payload: { title } });
    return NextResponse.json({ ok: true, post: created }, { status: 201 });
  } catch (err) {
    console.error("[agent-blog] create failed", err);
    return NextResponse.json({ error: "Could not create post" }, { status: 500 });
  }
}
