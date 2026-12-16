import { site } from "@/lib/site";

const nearby = site.areaServed.filter((a) => !["Rochester, NY", "Portland Ave", "Northeast Rochester"].includes(a));

/** Plain-text local context for "near me" and neighborhood searches. */
export function ServiceArea() {
  return (
    <section aria-labelledby="service-area-heading" className="card p-8">
      <p className="eyebrow">Serving Northeast Rochester</p>
      <h2 id="service-area-heading" className="mt-4 font-display text-3xl text-espresso">Your neighborhood salon and beauty supply.</h2>
      <p className="mt-4 text-sm leading-7 text-espresso/75">
        {site.shortName} is at {site.address}, on Portland Avenue in northeast Rochester. Clients come to us for sew-ins, braids, silk presses and hair bundles from across the 14621 area and nearby:
      </p>
      <ul className="mt-5 grid gap-3 text-sm leading-6 text-espresso/75 grid-cols-2 sm:grid-cols-3">
        {nearby.map((n) => (
          <li key={n} className="font-semibold text-espresso">{n === "14621" ? "The 14621 ZIP code" : n}</li>
        ))}
      </ul>
    </section>
  );
}
