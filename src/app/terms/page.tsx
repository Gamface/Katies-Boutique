import type { Metadata } from "next";
export const metadata: Metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <div className="container-shell py-14 sm:py-20">
      <div className="mx-auto max-w-3xl">
        <p className="eyebrow">Legal</p>
        <h1 className="section-title mt-4">Terms & Booking Policy</h1>
        <div className="mt-8 space-y-5 text-sm leading-7 text-espresso/75">
          <p><strong>Appointments:</strong> Recommended for installs, braids, and color services. Walk-ins welcome based on chair availability.</p>
          <p><strong>Cancellations:</strong> Please provide at least 24 hours notice when possible. Deposits (when required) may be non-refundable depending on the booking policy shown at checkout.</p>
          <p><strong>Pricing:</strong> Service and product prices shown as “starting at” may vary based on length, texture, complexity, and product selection. Final pricing is confirmed before service.</p>
          <p><strong>Products:</strong> In-store pickup availability may vary. Please call to confirm texture/length/brand availability.</p>
          <p className="text-xs text-espresso/55">Starter terms for scaffold; replace with your final salon policies before launch.</p>
        </div>
      </div>
    </div>
  );
}
