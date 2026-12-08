import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getDataProvider } from "@/lib/providers";
import { getSessionUser, demoAdminAllowed } from "@/lib/auth";

/** Human publish gate: only signed-in staff can publish. Agent API keys are rejected here. */
export async function POST(_request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const user = demoAdminAllowed() ? { id: "demo", role: "admin" as const } : await getSessionUser();
  if (!user || (user.role !== "staff" && user.role !== "admin")) {
    return NextResponse.json({ error: "Publishing requires a signed-in staff member." }, { status: 403 });
  }
  const db = getDataProvider();
  const post = await db.blog.update(params.id, { status: "published" });
  if (!post) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await db.audit.log({ actorType: "staff", actorId: user.id, action: "blog.publish", entity: "blog_post", entityId: params.id });
  revalidatePath("/blog");
  revalidatePath(`/blog/${params.id}`);
  return NextResponse.json({ ok: true, post });
}
