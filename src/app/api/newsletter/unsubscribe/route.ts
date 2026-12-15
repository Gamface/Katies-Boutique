import { NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { getDataProvider } from "@/lib/providers";
import { unsubscribeSignature } from "@/lib/newsletter";

function validSig(email: string, sig: string) {
  const expected = Buffer.from(unsubscribeSignature(email));
  const given = Buffer.from(sig);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const email = (url.searchParams.get("email") || "").toLowerCase();
  const sig = url.searchParams.get("sig") || "";
  const result = new URL("/newsletter", url.origin);
  if (!email || !validSig(email, sig)) {
    result.searchParams.set("status", "invalid");
    return NextResponse.redirect(result);
  }
  await getDataProvider().subscribers.unsubscribe(email);
  result.searchParams.set("status", "unsubscribed");
  return NextResponse.redirect(result);
}
