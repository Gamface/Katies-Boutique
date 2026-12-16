export type Service = {
  slug: string;
  name: string;
  duration: string;
  price: string;
  category: "sewins" | "braids" | "color" | "treatments";
  includes: string;
  stylist: "Mrs. Katie" | "Alexis" | "Mrs. Katie & Alexis";
  hairNote: string;
  maintenanceWeeks?: number;
};

export const services: Service[] = [
  { slug: "traditional-sew-in", name: "Traditional Sew-In", duration: "2.5-3 hrs", price: "Starting at $150", category: "sewins", includes: "Shampoo, condition, braid-down & sew-in install", stylist: "Mrs. Katie & Alexis", hairNote: "Bring your bundles or reserve 100% human hair from our shelf before your appointment.", maintenanceWeeks: 6 },
  { slug: "closure-frontal-install", name: "Closure / Frontal Install", duration: "3-4 hrs", price: "Starting at $200", category: "sewins", includes: "Install, customization, styling & natural blend finish", stylist: "Alexis", hairNote: "Need a closure/frontal? We can match texture and have it ready at your chair.", maintenanceWeeks: 6 },
  { slug: "quick-weave", name: "Quick Weave", duration: "1.5-2 hrs", price: "Starting at $100", category: "sewins", includes: "Protective mold, install & style", stylist: "Mrs. Katie & Alexis", hairNote: "Ask about in-stock hair options for same-week installs.", maintenanceWeeks: 4 },
  { slug: "wig-install-customization", name: "Wig Install / Customization", duration: "2-3 hrs", price: "Starting at $125", category: "sewins", includes: "Braid-down, install, melt/customization & style", stylist: "Alexis", hairNote: "Bring your wig or shop lace/frontals in-store before your chair time." },
  { slug: "knotless-braids", name: "Knotless Braids", duration: "4-6 hrs", price: "Starting at $180", category: "braids", includes: "Scalp prep, braid install & style finish", stylist: "Mrs. Katie & Alexis", hairNote: "Braiding hair available in-store — reserve your packs when booking so it's ready.", maintenanceWeeks: 6 },
  { slug: "box-braids", name: "Box Braids", duration: "4-6 hrs", price: "Starting at $160", category: "braids", includes: "Parting, braid install & moisturizing finish", stylist: "Mrs. Katie & Alexis", hairNote: "We can help you pick the right length and amount of braiding hair.", maintenanceWeeks: 8 },
  { slug: "stitch-braids-cornrows", name: "Stitch Braids / Cornrows", duration: "2-3 hrs", price: "Starting at $85", category: "braids", includes: "Clean parts, feed-in/stitch styling & edge finish", stylist: "Alexis", hairNote: "Edge control and braid products available in-store." },
  { slug: "kids-protective-style", name: "Kids Protective Style", duration: "2-3 hrs", price: "Starting at $75", category: "braids", includes: "Gentle detangle, protective style & kid-friendly care", stylist: "Mrs. Katie", hairNote: "Ask about gentle products for kids' scalp and hair care." },
  { slug: "silk-press", name: "Silk Press", duration: "1.5-2 hrs", price: "Starting at $85", category: "color", includes: "Shampoo, deep condition, blowout & silk press", stylist: "Mrs. Katie & Alexis", hairNote: "We use salon-grade heat protection and healthy-hair products from our shelf." },
  { slug: "custom-color-gloss", name: "Custom Color & Gloss", duration: "2-3 hrs", price: "Starting at $120", category: "color", includes: "Consultation, color/gloss application & style", stylist: "Alexis", hairNote: "Color services include hair-health check and product recommendations." },
  { slug: "cut-and-shape", name: "Cut & Shape", duration: "45-60 min", price: "Starting at $45", category: "color", includes: "Trim/cut, shape & finish", stylist: "Mrs. Katie & Alexis", hairNote: "Add a treatment for extra moisture and strength." },
  { slug: "relaxer-touch-up", name: "Relaxer / Touch-Up", duration: "1.5 hrs", price: "Starting at $75", category: "color", includes: "Touch-up application, neutralize & style", stylist: "Mrs. Katie", hairNote: "Healthy scalp check included before chemical services." },
  { slug: "nairobi-treatment", name: "Nairobi Protein & Moisture Treatment", duration: "45 min", price: "Starting at $45", category: "treatments", includes: "Protein/moisture balance treatment & steam", stylist: "Mrs. Katie & Alexis", hairNote: "Nairobi products used in-chair are also available for take-home care." },
  { slug: "deep-condition-steam", name: "Deep Condition & Steam Treatment", duration: "45 min", price: "Starting at $40", category: "treatments", includes: "Deep cleanse, steam hydration & moisture seal", stylist: "Mrs. Katie & Alexis", hairNote: "Great add-on before installs, braids, and silk press." },
  { slug: "scalp-care-prep", name: "Scalp Care Prep", duration: "30 min", price: "Starting at $30", category: "treatments", includes: "Scalp cleanse, soothing prep & moisture", stylist: "Mrs. Katie & Alexis", hairNote: "Recommended before protective styles." },
  { slug: "trim-healthy-hair-check", name: "Trim & Healthy Hair Check", duration: "30 min", price: "Starting at $25", category: "treatments", includes: "Ends assessment, trim & care plan", stylist: "Mrs. Katie", hairNote: "Ask for a take-home routine using Design Essentials or Nairobi." },
];

export const bundles = [
  { name: "The Classic Sew-In Bundle", description: "3 Human Hair Bundles + Shampoo, Deep Condition & Full Sew-In Install", price: "Starting at $325", tag: "Most Popular", includes: ["3 bundles (in-stock options)", "Shampoo + deep condition", "Traditional sew-in install", "Styling finish"], stylist: "Mrs. Katie & Alexis" },
  { name: "The Braid & Glow Package", description: "Braiding Hair Included + Scalp Care Prep + Knotless or Box Braids", price: "Starting at $220", tag: "Protective Style", includes: ["Braiding hair included", "Scalp care prep", "Knotless or box braids", "Moisture finish"], stylist: "Mrs. Katie & Alexis" },
  { name: "The Healthy Hair Silk & Color Reset", description: "Design Essentials / Nairobi Hydration Steam Treatment + Trim + Silk Press or Color", price: "Starting at $185", tag: "Healthy Hair First", includes: ["Steam hydration treatment", "Trim/healthy-hair check", "Silk press or color service", "Take-home product recommendation"], stylist: "Mrs. Katie & Alexis" },
];

export type Product = {
  slug: string;
  name: string;
  category: "Human Hair & Weaves" | "Professional Haircare Lines" | "Hot Tools & Styling Essentials";
  price: string;
  description: string;
  image: string;
  stylistPick?: string;
  usedInSalon: boolean;
};

export const products: Product[] = [
  { slug: "brazilian-body-wave-bundles", name: "100% Human Hair Bundles", category: "Human Hair & Weaves", price: "From $79", description: "Bundles in multiple textures and lengths for sew-ins, quick weaves, and custom looks.", image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=80", stylistPick: "Alexis's go-to for full sew-ins with natural movement.", usedInSalon: true },
  { slug: "lace-closure-frontal", name: "Closures & Frontals", category: "Human Hair & Weaves", price: "From $65", description: "Lace closures and frontals matched to your texture for a seamless install.", image: "https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=900&q=80", stylistPick: "Ask Mrs. Katie to match your texture before you buy.", usedInSalon: true },
  { slug: "nairobi-haircare", name: "Nairobi Professional Haircare", category: "Professional Haircare Lines", price: "From $14", description: "Salon-grade moisture, protein, and styling essentials trusted in the chair.", image: "https://images.unsplash.com/photo-1526947425960-945c6e72858f?auto=format&fit=crop&w=900&q=80", stylistPick: "Mrs. Katie's pick for moisture/protein balance between installs.", usedInSalon: true },
  { slug: "design-essentials", name: "Design Essentials & Matrix", category: "Professional Haircare Lines", price: "From $16", description: "Professional lines for healthy hair maintenance between appointments.", image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=80", stylistPick: "Used for silk press prep and healthy-hair maintenance.", usedInSalon: true },
  { slug: "hot-tools", name: "Hot Tools & Styling Essentials", category: "Hot Tools & Styling Essentials", price: "From $29", description: "Flat irons, blow dryers, edge controls, mousses, and satin hair protection.", image: "https://images.unsplash.com/photo-1522338242992-e1a54906a8da?auto=format&fit=crop&w=900&q=80", stylistPick: "Alexis recommends pairing heat tools with a protectant every time.", usedInSalon: true },
  { slug: "satin-protection", name: "Satin Bonnets & Edge Wraps", category: "Hot Tools & Styling Essentials", price: "From $12", description: "Protect your style overnight with satin essentials picked by your stylist.", image: "https://images.unsplash.com/photo-1620331311520-246422fd82f9?auto=format&fit=crop&w=900&q=80", stylistPick: "Mrs. Katie's must-have for preserving braids and silk presses overnight.", usedInSalon: true },
];

export const testimonials = [
  { name: "Rochester Client", quote: "Mrs. Katie makes you feel like family. My sew-in was flawless and my natural hair was cared for underneath.", rating: 5 },
  { name: "Google Reviewer", quote: "Alexis is precise and professional. The shop is clean, welcoming, and they helped me pick the right bundles.", rating: 5 },
  { name: "Loyal Customer", quote: "Love that I can buy my hair and get it installed in one place. Honest advice and beautiful results every time.", rating: 5 },
];

export type GalleryItem = {
  src: string;
  label: string;
  stylist: string;
  service: string;
  /** What the photo shows: texture, technique, finish. Written for screen readers and image search. */
  look: string;
  /**
   * true while the photo is a stock placeholder. Alt text then describes the look
   * without claiming it is Katie's work. Set false when you swap in a real client photo.
   */
  stockPhoto: boolean;
};

/**
 * Descriptive alt text. Real photos credit the stylist and the shop;
 * stock placeholders only describe the look and the service offered.
 * Example (real photo): "Traditional sew-in with leave-out on natural hair by Alexis at Katie's Hair Boutique, Rochester NY"
 */
export function galleryAlt(g: Pick<GalleryItem, "look" | "stylist" | "service" | "stockPhoto">) {
  return g.stockPhoto
    ? `${g.look} (example of our ${g.service.toLowerCase()} service)`
    : `${g.look} by ${g.stylist} at Katie's Hair Boutique, Rochester NY`;
}

export const galleryItems: GalleryItem[] = [
  { src: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=80", look: "Sleek, shoulder-length silk press with a straight, glossy finish", label: "Silk Press", stylist: "Mrs. Katie & Alexis", service: "Silk Press + Trim", stockPhoto: true },
  { src: "https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=900&q=80", look: "Long knotless box braids, a lightweight protective style", label: "Knotless Braids", stylist: "Alexis", service: "Knotless Braids", stockPhoto: true },
  { src: "https://images.unsplash.com/photo-1634449571010-02389ed0f9b0?auto=format&fit=crop&w=900&q=80", look: "Full sew-in with human hair bundles and soft, voluminous curls", label: "Sew-In Install", stylist: "Mrs. Katie", service: "Traditional Sew-In", stockPhoto: true },
  { src: "https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=900&q=80", look: "Shelf of professional haircare products for moisture and styling", label: "Beauty Supplies", stylist: "Mrs. Katie & Alexis", service: "In-Store Product Match", stockPhoto: true },
];
