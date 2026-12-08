import { NextResponse } from "next/server";

/** Liveness check used by the Docker healthcheck and the deploy script. */
export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json({ ok: true, time: new Date().toISOString() });
}
