import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    name: "katies-boutique-blog-agent-api",
    version: "0.1.0",
    auth: {
      type: "bearer_api_key",
      header: "Authorization: Bearer <AGENT_API_KEY>",
      note: "Scaffold only. Production must validate scoped API keys and enforce role/permissions.",
    },
    resources: {
      posts: {
        fields: ["id", "slug", "title", "excerpt", "body", "tags", "status", "author", "date", "source", "seoTitle", "seoDescription"],
        statuses: ["draft", "review", "scheduled", "published"],
      },
    },
    endpoints: [
      { method: "GET", path: "/api/agent/blog/capabilities" },
      { method: "GET", path: "/api/agent/blog/posts" },
      { method: "POST", path: "/api/agent/blog/posts" },
      { method: "GET", path: "/api/agent/blog/posts/:id" },
      { method: "PATCH", path: "/api/agent/blog/posts/:id" },
      { method: "POST", path: "/api/agent/blog/posts/:id/publish" },
    ],
    safety: {
      defaultStatus: "draft",
      humanPublishGate: true,
      auditLog: true,
    },
  });
}
