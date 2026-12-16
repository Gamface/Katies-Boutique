import { redirect } from "next/navigation";
import { site } from "@/lib/site";

// Short link for the counter QR code / SMS follow-ups.
export default function ReviewPage() {
  redirect(site.googleReviewUrl || site.mapUrl);
}
