import Link from "next/link";
import { getFaqs } from "@/lib/faq";
import { pageMeta } from "@/lib/seo";
import { breadcrumbSchema } from "@/lib/schema";
import { site } from "@/lib/site";
import { FaqSection } from "@/components/faq-section";
import { JsonLd } from "@/components/json-ld";

export const metadata = pageMeta({
  title: "FAQ: Walk-Ins, Hair + Install, Brands & Hours",
  description: "Answers about Katie's Hair Boutique & Beauty Supplies in Rochester, NY 14621: walk-ins, buying hair before a sew-in, hair + install packages, stylists, hours, parking and payment.",
  path: "/faq",
});

export default function FaqPage() {
  return (
    <div className="container-shell py-14 sm:py-20">
      <JsonLd nodes={[breadcrumbSchema([{ name: "FAQ", path: "/faq" }])]} />
      <h1 className="section-title">Frequently asked questions</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-espresso/70">
        Straight answers about booking, walk-ins, buying hair and getting it installed at {site.address}. Still have a question? Call{" "}
        <a href={site.phoneHref} className="text-clay underline underline-offset-4">{site.phone}</a>.
      </p>
      <FaqSection faqs={getFaqs()} eyebrow="Katie's Hair Boutique" title="Everything clients ask us" showAllLink={false} />
      <div className="flex flex-wrap gap-4">
        <Link href="/book" className="btn-primary">Book Your Chair</Link>
        <Link href="/contact" className="btn-outline">Get Directions</Link>
      </div>
    </div>
  );
}
