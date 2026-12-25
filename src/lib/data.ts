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
  { slug: "classic-sew-in-bundle", maintenanceWeeks: 6, name: "The Classic Sew-In Bundle", description: "3 Human Hair Bundles + Shampoo, Deep Condition & Full Sew-In Install", price: "Starting at $325", tag: "Most Popular", includes: ["3 bundles (in-stock options)", "Shampoo + deep condition", "Traditional sew-in install", "Styling finish"], stylist: "Mrs. Katie & Alexis" },
  { slug: "braid-and-glow-package", maintenanceWeeks: 6, name: "The Braid & Glow Package", description: "Braiding Hair Included + Scalp Care Prep + Knotless or Box Braids", price: "Starting at $220", tag: "Protective Style", includes: ["Braiding hair included", "Scalp care prep", "Knotless or box braids", "Moisture finish"], stylist: "Mrs. Katie & Alexis" },
  { slug: "healthy-hair-silk-color-reset", maintenanceWeeks: undefined as number | undefined, name: "The Healthy Hair Silk & Color Reset", description: "Design Essentials / Nairobi Hydration Steam Treatment + Trim + Silk Press or Color", price: "Starting at $185", tag: "Healthy Hair First", includes: ["Steam hydration treatment", "Trim/healthy-hair check", "Silk press or color service", "Take-home product recommendation"], stylist: "Mrs. Katie & Alexis" },
];

export const testimonials = [
  { name: "Rochester Client", quote: "Mrs. Katie makes you feel like family. My sew-in was flawless and my natural hair was cared for underneath.", rating: 5 },
  { name: "Google Reviewer", quote: "Alexis is precise and professional. The shop is clean, welcoming, and they helped me pick the right bundles.", rating: 5 },
  { name: "Loyal Customer", quote: "Love that I can buy my hair and get it installed in one place. Honest advice and beautiful results every time.", rating: 5 },
];

export const galleryItems = [
  { src: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=80", alt: "Sleek silk press style", label: "Silk Press", stylist: "Mrs. Katie & Alexis", service: "Silk Press + Trim" },
  { src: "https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=900&q=80", alt: "Protective knotless braids", label: "Knotless Braids", stylist: "Alexis", service: "Knotless Braids" },
  { src: "https://images.unsplash.com/photo-1634449571010-02389ed0f9b0?auto=format&fit=crop&w=900&q=80", alt: "Sew-in extension install", label: "Sew-In Install", stylist: "Mrs. Katie", service: "Traditional Sew-In" },
  { src: "https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=900&q=80", alt: "Salon beauty products shelf", label: "Beauty Supplies", stylist: "Mrs. Katie & Alexis", service: "In-Store Product Match" },
];
