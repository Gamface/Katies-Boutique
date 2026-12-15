import { NextResponse } from "next/server";
import { getDataProvider } from "@/lib/providers";

/**
 * Daily housekeeping, called once a day by the server's cron (see DEPLOY.md):
 *   curl -H "Authorization: Bearer $CRON_SECRET" https://<site>/api/cron/daily
 * Right now it makes one small database read. Supabase pauses Free-plan projects that see too little
 * activity in a week, so this keeps the shop's data online even in a quiet week.
 * Appointment reminders are sent by Square, which holds the bookings.
 */
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const db = getDataProvider();
  try {
    await db.ping();
  } catch (err) {
    console.error("[cron] database ping failed", err);
    return NextResponse.json({ ok: false, provider: db.name }, { status: 503 });
  }
  return NextResponse.json({ ok: true, provider: db.name });
}
