import { site, amenityList } from "@/lib/site";
import { pageMeta } from "@/lib/seo";
import { getFaqsFor } from "@/lib/faq";
import { breadcrumbSchema } from "@/lib/schema";
import { FaqSection } from "@/components/faq-section";
import { JsonLd } from "@/components/json-ld";
import { ServiceArea } from "@/components/service-area";

export const metadata = pageMeta({
  title: "Location & Hours: 1071 Portland Ave, Rochester NY 14621",
  description: "Directions, hours and phone for Katie's Hair Boutique & Beauty Supplies at 1071 Portland Ave in northeast Rochester, NY 14621, near Irondequoit and North Winton Village. Call (585) 342-0100.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <div className="container-shell py-14 sm:py-20">
      <JsonLd nodes={[breadcrumbSchema([{ name: "Location & Hours", path: "/contact" }])]} />
      <p className="eyebrow">Location & Hours</p>
      <h1 className="section-title mt-4">Visit Katie’s in Rochester.</h1>
      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <div className="card p-8">
          <h2 className="font-display text-2xl text-espresso">Katie’s Hair Boutique & Beauty Supplies</h2>
          <dl className="mt-6 space-y-5 text-sm leading-7 text-espresso/75">
            <div><dt className="font-semibold text-espresso">Address</dt><dd>{site.address}</dd></div>
            <div><dt className="font-semibold text-espresso">Phone</dt><dd><a className="text-clay underline underline-offset-4" href={site.phoneHref}>{site.phone}</a></dd></div>
            <div><dt className="font-semibold text-espresso">Hours</dt><dd>{site.hours.map((h) => <div key={h.days}>{h.days}: {h.hours}</div>)}</dd></div>
            <div><dt className="font-semibold text-espresso">Amenities</dt><dd>{amenityList().join(" • ")}</dd></div>
          </dl>
          <div className="mt-8 flex flex-wrap gap-4">
            <a href={site.mapUrl} target="_blank" rel="noreferrer" className="btn-primary">Get Directions</a>
            <a href={site.phoneHref} className="btn-outline">Call Now</a>
          </div>
        </div>
        <div className="card overflow-hidden p-2">
          <iframe
            title="Katie's Hair Boutique map"
            src="https://www.google.com/maps?q=1071+Portland+Ave+Rochester+NY+14621&output=embed"
            className="h-full min-h-[420px] w-full rounded-xl"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
      <div className="mt-8">
        <ServiceArea />
      </div>
      <FaqSection faqs={getFaqsFor("visit")} title="Visiting Katie's" />
    </div>
  );
}
