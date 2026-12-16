import { NextResponse } from "next/server";
import { site } from "@/lib/site";

/**
 * Short link printed on the in-shop QR code (katieshairboutique.com/review).
 * Goes straight to Google's "write a review" box once NEXT_PUBLIC_GOOGLE_REVIEW_URL is set;
 * until then it opens the Google Maps listing, where "Write a review" is one tap away.
 */
export function GET() {
  const target = site.googleReviewUrl.startsWith("https://")
    ? site.googleReviewUrl
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${site.name}, ${site.address}`)}`;
  return NextResponse.redirect(target, { status: 302, headers: { "X-Robots-Tag": "noindex", "Cache-Control": "no-store" } });
}
