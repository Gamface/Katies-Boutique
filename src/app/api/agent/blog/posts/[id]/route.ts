import { NextResponse } from "next/server";
import { seedPosts, type BlogPost } from "@/lib/blog";

const posts: BlogPost[] = [...seedPosts];

function authorized(request: Request) {
  const key = process.env.AGENT_API_KEY;
  if (!key) return true;
  return (request.headers.get("authorization") || "") === `Bearer ${key}`;
}

export async function GET(request: Request, { params }: { params: { id: string } }) {
  if (!authorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const post = posts.find((p) => p.slug === params.id);
  if (!post) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ post });
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  if (!authorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const idx = posts.findIndex((p) => p.slug === params.id);
  if (idx < 0) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const body = await request.json().catch(() => ({}));
  const current = posts[idx];
  posts[idx] = {
    ...current,
    ...("title" in body ? { title: String(body.title) } : {}),
    ...("excerpt" in body ? { excerpt: String(body.excerpt) } : {}),
    ...("body" in body ? { body: Array.isArray(body.body) ? body.body.map(String) : [String(body.body)] } : {}),
    ...("tags" in body ? { tags: Array.isArray(body.tags) ? body.tags.map(String) : current.tags } : {}),
    // status changes are restricted in production; keep draft/review here.
    ...("status" in body && ["draft", "review"].includes(String(body.status)) ? { status: body.status as BlogPost["status"] } : {}),
  };
  return NextResponse.json({ ok: true, post: posts[idx] });
}
