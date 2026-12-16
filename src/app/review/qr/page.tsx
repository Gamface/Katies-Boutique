import QRCode from "qrcode";
import type { Metadata } from "next";
import { site, siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Review QR Code (print)",
  robots: { index: false, follow: false },
};

/**
 * Printable counter card. The QR always points at /review on our own domain,
 * so the printed card keeps working if the Google review link ever changes.
 */
export default async function ReviewQrPage() {
  const reviewLink = `${siteUrl}/review`;
  const svg = await QRCode.toString(reviewLink, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#1E1410", light: "#FFFFFF" } });
  return (
    <div className="container-shell py-10 print:py-0">
      <div className="mx-auto max-w-md rounded-[2rem] border-2 border-gold/50 bg-white p-10 text-center print:border-espresso">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-clay">Loved your visit?</p>
        <h1 className="mt-3 font-display text-4xl leading-tight text-espresso">Leave us a Google review</h1>
        <div className="mx-auto mt-8 w-64" aria-label={`QR code linking to ${reviewLink}`} role="img" dangerouslySetInnerHTML={{ __html: svg }} />
        <p className="mt-6 text-sm text-espresso/70">Scan with your phone camera, or visit</p>
        <p className="mt-1 font-semibold text-espresso">{reviewLink.replace(/^https:\/\//, "")}</p>
        <p className="mt-6 text-xs leading-6 text-espresso/60">Mentioning your stylist and your service (sew-in, braids, silk press…) helps neighbors find us.</p>
        <p className="mt-6 font-display text-xl text-espresso">{site.shortName}</p>
      </div>
      <p className="mt-6 text-center text-xs text-espresso/50 print:hidden">Print this page (Ctrl+P) and set it at the counter and each station.</p>
    </div>
  );
}
