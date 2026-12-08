import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    name: "katies-boutique-blog-agent-api",
    version: "0.2.0",
    auth: {
      type: "bearer_api_key",
      header: "Authorization: Bearer <agent key>",
      note: "Keys are stored hashed in agent_api_keys with scopes (blog:read, blog:write), or set AGENT_API_KEY. All writes are audit-logged.",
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
      { method: "POST", path: "/api/agent/blog/posts/:id/publish", note: "Staff session only (human publish gate); agent keys are rejected." },
    ],
    safety: {
      defaultStatus: "draft",
      humanPublishGate: true,
      auditLog: true,
    },
  });
}
