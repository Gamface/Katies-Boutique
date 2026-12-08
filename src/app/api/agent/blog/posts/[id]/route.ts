import { NextResponse } from "next/server";
import { limitRequest } from "@/lib/rate-limit";
import type { BlogPost } from "@/lib/blog";
import { getDataProvider } from "@/lib/providers";
import { authenticateAgent, hasScope } from "@/lib/agent-auth";

export async function GET(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const auth = await authenticateAgent(request);
  if (!auth.ok || !hasScope(auth.key, "blog:read")) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const limited = limitRequest(request, "agent-read", 120, 60 * 60 * 1000, auth.key.id);
  if (limited) return limited;
  const post = await getDataProvider().blog.getBySlug(params.id, { includeUnpublished: true });
  if (!post) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ post });
}

export async function PATCH(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const auth = await authenticateAgent(request);
  if (!auth.ok || !hasScope(auth.key, "blog:write")) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const limited = limitRequest(request, "agent-write", 30, 60 * 60 * 1000, auth.key.id);
  if (limited) return limited;
  const db = getDataProvider();
  const current = await db.blog.getBySlug(params.id, { includeUnpublished: true });
  if (!current) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (current.status === "published") return NextResponse.json({ error: "Published posts can only be edited by staff." }, { status: 403 });

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const patch: Partial<BlogPost> = {};
  if ("title" in body) patch.title = String(body.title).slice(0, 200);
  if ("excerpt" in body) patch.excerpt = String(body.excerpt).slice(0, 300);
  if ("body" in body) patch.body = Array.isArray(body.body) ? body.body.map(String) : [String(body.body)];
  if ("tags" in body && Array.isArray(body.tags)) patch.tags = body.tags.map(String).slice(0, 12);
  // Agents may only move between draft and review. Publishing requires a human (see ./publish).
  if ("status" in body && ["draft", "review"].includes(String(body.status))) patch.status = body.status as BlogPost["status"];

  const post = await db.blog.update(params.id, patch);
  await db.audit.log({ actorType: "agent", actorId: auth.key.id, action: "blog.update", entity: "blog_post", entityId: params.id, payload: { fields: Object.keys(patch) } });
  return NextResponse.json({ ok: true, post });
}
