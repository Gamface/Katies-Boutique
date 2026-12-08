import { NextResponse } from "next/server";
import { seedPosts, type BlogPost } from "@/lib/blog";

// Scaffold in-memory store. Production: Supabase `blog_posts` + auth + audit log.
const posts: BlogPost[] = [...seedPosts];

function authorized(request: Request) {
  const key = process.env.AGENT_API_KEY;
  if (!key) return { ok: true, mode: "dev-unprotected" as const }; // scaffold convenience
  const auth = request.headers.get("authorization") || "";
  return { ok: auth === `Bearer ${key}`, mode: "protected" as const };
}

export async function GET(request: Request) {
  const auth = authorized(request);
  if (!auth.ok) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const items = status ? posts.filter((p) => p.status === status) : posts;
  return NextResponse.json({ items, count: items.length });
}

export async function POST(request: Request) {
  const auth = authorized(request);
  if (!auth.ok) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await request.json();
    const title = String(body.title || "").trim();
    if (!title) return NextResponse.json({ error: "title is required" }, { status: 400 });
    const slug = String(body.slug || title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")).slice(0, 120);
    if (posts.some((p) => p.slug === slug)) return NextResponse.json({ error: "slug already exists" }, { status: 409 });
    const post: BlogPost = {
      slug,
      title,
      excerpt: String(body.excerpt || "").slice(0, 300),
      date: String(body.date || new Date().toISOString().slice(0, 10)),
      author: String(body.author || "AI Agent"),
      status: "draft", // safety: agent-created content defaults to draft
      tags: Array.isArray(body.tags) ? body.tags.map(String).slice(0, 12) : [],
      body: Array.isArray(body.body) ? body.body.map(String) : [String(body.body || "")].filter(Boolean),
      source: "agent",
    };
    posts.push(post);
    // TODO: persist to DB, write audit log (actor=agent key id), trigger review webhook.
    return NextResponse.json({ ok: true, post }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
}
