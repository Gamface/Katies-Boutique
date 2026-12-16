import Image from "next/image";
import { site, stylists, yearsInBusiness } from "@/lib/site";
import { pageMeta } from "@/lib/seo";
import { breadcrumbSchema } from "@/lib/schema";
import { JsonLd } from "@/components/json-ld";

export const metadata = pageMeta({
  title: "About Mrs. Katie & Alexis",
  description: "Meet Mrs. Katie and Alexis, the stylists behind Katie's Hair Boutique & Beauty Supplies, a family-rooted hair salon and beauty supply store on Portland Ave in Rochester, NY 14621.",
  path: "/about",
});

export default function AboutPage() {
  const years = yearsInBusiness();
  return (
    <div className="container-shell py-14 sm:py-20">
      <JsonLd nodes={[breadcrumbSchema([{ name: "About", path: "/about" }])]} />
      <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-sand">
          <Image src="https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1200&q=80" alt="Smooth, healthy styled hair" fill className="object-cover" />
        </div>
        <div>
          <p className="eyebrow">Our Story</p>
          <h1 className="section-title mt-4">Rooted in Rochester. Focused on healthy hair.</h1>
          <p className="mt-6 text-base leading-8 text-espresso/75">
            Katie’s Hair Boutique & Beauty Supplies has served Rochester{years ? ` for over ${years} years` : ""} with warm, family-rooted care. Led by Mrs. Katie and Alexis, we combine expert styling with a fully stocked beauty supply shop—so you can get the hair, the products, and the install in one trusted stop.
          </p>
          <p className="mt-4 text-base leading-8 text-espresso/75">
            From sew-ins and braids to silk presses, color, and healthy-hair treatments, we believe every client deserves a style that looks beautiful and protects the hair underneath.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {stylists.map((s) => (
              <div key={s.name} id={s.name.toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "")} className="rounded-2xl border border-espresso/10 bg-white p-5">
                <h2 className="font-display text-2xl text-espresso">{s.name}</h2>
                <p className="mt-2 text-sm leading-7 text-espresso/70">{s.bio}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 text-sm text-espresso/65">Visit us at {site.address} or call <a className="text-clay underline" href={site.phoneHref}>{site.phone}</a>.</p>
        </div>
      </div>
    </div>
  );
}
