import type { Metadata } from "next";
import { site } from "@/lib/site";
export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <div className="container-shell py-14 sm:py-20">
      <div className="mx-auto max-w-3xl">
        <p className="eyebrow">Legal</p>
        <h1 className="section-title mt-4">Privacy Policy</h1>
        <div className="mt-8 space-y-5 text-sm leading-7 text-espresso/75">
          <p>We collect information you provide when booking, creating an account, placing an order, contacting us, or subscribing to our newsletter (such as name, email, phone, and service/order details).</p>
          <p>We use this information to provide services, manage appointments/orders, respond to messages, send transactional emails, and send marketing emails only when you opt in. You can unsubscribe from marketing emails at any time.</p>
          <p>We may use trusted providers for booking, payments, hosting, and email delivery (e.g., booking provider, Stripe, Supabase, Resend/Brevo/Mailchimp). We do not sell personal information.</p>
          <p>For privacy requests, contact us at <a className="text-clay underline" href={site.phoneHref}>{site.phone}</a> or visit {site.address}.</p>
          <p className="text-xs text-espresso/55">This is a starter policy and should be reviewed for your final business/legal requirements before launch.</p>
        </div>
      </div>
    </div>
  );
}
