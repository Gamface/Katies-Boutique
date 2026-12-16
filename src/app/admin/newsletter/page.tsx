import type { Metadata } from "next";

export const metadata: Metadata = { title: "Newsletter Admin", robots: { index: false, follow: false } };

export default function AdminNewsletterPage() {
  return (
    <div className="container-shell py-14 sm:py-20">
      <p className="eyebrow">Newsletter</p>
      <h1 className="section-title mt-4">Subscribers & campaigns</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-espresso/70">Manage newsletter subscribers, segments, and campaigns. Provider integration is pluggable (default: Resend; alternatives: Brevo/Mailchimp).</p>
      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="font-display text-2xl text-espresso">Subscribers</h2>
          <p className="mt-3 text-sm leading-7 text-espresso/70">Connect to `newsletter_subscribers` table to show active/pending/unsubscribed counts, consent source, and export.</p>
          <div className="mt-6 rounded-xl bg-ivory p-4 text-sm text-espresso/70">API scaffold: <code>/api/newsletter</code></div>
        </div>
        <div className="card p-6">
          <h2 className="font-display text-2xl text-espresso">Campaign draft (MVP)</h2>
          <form className="mt-4 space-y-4">
            <input className="w-full rounded-xl border border-espresso/15 px-4 py-3 text-sm" placeholder="Subject line" />
            <textarea className="min-h-40 w-full rounded-xl border border-espresso/15 px-4 py-3 text-sm" placeholder="Write your promo or hair tip..." />
            <button type="button" className="btn-primary">Save Draft (coming soon)</button>
          </form>
        </div>
      </div>
    </div>
  );
}
