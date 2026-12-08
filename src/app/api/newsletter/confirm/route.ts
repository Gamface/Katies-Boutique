import { NextResponse } from "next/server";
import { getDataProvider } from "@/lib/providers";
import { syncSubscriberToListmonk } from "@/lib/providers/email";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get("token") || "";
  const result = new URL("/newsletter", url.origin);
  if (!token) {
    result.searchParams.set("status", "invalid");
    return NextResponse.redirect(result);
  }
  const sub = await getDataProvider().subscribers.confirm(token);
  if (sub) {
    await syncSubscriberToListmonk(sub.email, sub.tags).catch((e) => console.error("[newsletter] listmonk sync failed", e));
  }
  result.searchParams.set("status", sub ? "confirmed" : "invalid");
  return NextResponse.redirect(result);
}
