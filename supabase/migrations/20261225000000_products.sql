-- Katie's Hair Boutique: shop products managed in /admin/products
-- Run after 20261208000000_init.sql. Safe to run again: existing products are left as they are.

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null check (name <> ''),
  category text not null,
  price_cents int check (price_cents > 0), -- null = no price yet, shown as "Price in store"
  price_from boolean not null default false, -- show "From $79" when the price varies
  description text not null default '',
  image_url text not null default '',
  stylist_pick text,
  used_in_salon boolean not null default false,
  hidden boolean not null default false,
  sort_order int not null default 0, -- lowest first, then newest first
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists touch_products on public.products;
create trigger touch_products before update on public.products
  for each row execute function public.touch_updated_at();

-- Anyone can see products that aren't hidden; only staff can change them.
alter table public.products enable row level security;
drop policy if exists "products: public read visible" on public.products;
create policy "products: public read visible" on public.products for select using (not hidden or public.is_staff());
drop policy if exists "products: staff manage" on public.products;
create policy "products: staff manage" on public.products for all using (public.is_staff()) with check (public.is_staff());

grant select on public.products to anon;
grant select, insert, update, delete on public.products to authenticated, service_role;

-- Product photos: public to view. Uploads only go through the site's server, after a staff check.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- Starting products: the ones that were written into the site before this page existed, plus the first
-- items from the shop's own pictures (no price yet). Same list as seedProducts in src/lib/products.ts.
insert into public.products (slug, name, category, price_cents, price_from, description, image_url, stylist_pick, used_in_salon, sort_order) values
  ('brazilian-body-wave-bundles', '100% Human Hair Bundles', 'Human Hair & Weaves', 7900, true, 'Bundles in multiple textures and lengths for sew-ins, quick weaves, and custom looks.', 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=80', 'Alexis''s go-to for full sew-ins with natural movement.', true, 1),
  ('lace-closure-frontal', 'Closures & Frontals', 'Human Hair & Weaves', 6500, true, 'Lace closures and frontals matched to your texture for a seamless install.', 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=900&q=80', 'Ask Mrs. Katie to match your texture before you buy.', true, 2),
  ('organic-root-stimulator-hair-mayonnaise', 'Organic Root Stimulator Hair Mayonnaise (454 g)', 'Professional Haircare Lines', null, false, 'A rich conditioning treatment made with olive oil, egg protein and herbs.', '/images/products/organic-root-stimulator-hair-mayonnaise.webp', null, false, 3),
  ('organic-root-stimulator-uplifting-shampoo', 'Organic Root Stimulator Uplifting Shampoo (9 fl oz)', 'Professional Haircare Lines', null, false, 'A wash-day shampoo that cleanses and helps detangle.', '/images/products/organic-root-stimulator-uplifting-shampoo.webp', null, false, 4),
  ('africas-best-olive-oil-leave-in-conditioner', 'Organics by Africa''s Best Olive Oil Leave-In Conditioner (6 fl oz)', 'Professional Haircare Lines', null, false, 'A leave-in conditioner made with extra virgin olive oil, for softness and shine.', '/images/products/africas-best-olive-oil-leave-in-conditioner.webp', null, false, 5),
  ('pantene-truly-natural-curl-custard', 'Pantene Truly Natural Defining Curls Styling Custard', 'Professional Haircare Lines', null, false, 'An oil-enriched styling custard for defining natural curls and adding shine.', '/images/products/pantene-truly-natural-curl-custard.webp', null, false, 6),
  ('pantene-truly-natural-deep-conditioner', 'Pantene Truly Natural Deep Conditioner (12.6 fl oz)', 'Professional Haircare Lines', null, false, 'An oil-enriched deep conditioner for moisture and easier detangling on natural hair.', '/images/products/pantene-truly-natural-deep-conditioner.webp', null, false, 7),
  ('parnevu-t-tree-herbal-grow', 'Parnevu T-Tree Herbal Grow (6 oz)', 'Professional Haircare Lines', null, false, 'A tea tree hair and scalp care cream in a 6 oz jar.', '/images/products/parnevu-t-tree-herbal-grow.webp', null, false, 8),
  ('prestige-dafrique-squeaky-clean-shampoo', 'Prestige d''Afrique Squeaky Clean Shampoo Deluxe (8 fl oz)', 'Professional Haircare Lines', null, false, 'A deep-cleaning shampoo for washing out glue residue and buildup.', '/images/products/prestige-dafrique-squeaky-clean-shampoo.webp', null, false, 9),
  ('roux-porosity-control-shampoo', 'Roux Porosity Control Shampoo (15.2 fl oz)', 'Professional Haircare Lines', null, false, 'A gentle shampoo for hair that has been colored, relaxed or permed.', '/images/products/roux-porosity-control-shampoo.webp', null, false, 10),
  ('roberts-diamond-bond-protective-shield', 'Robert''s Diamond Bond Protective Shield (8 fl oz)', 'Hot Tools & Styling Essentials', null, false, 'A clear protective layer that goes on before glued styles, between the glue and your natural hair.', '/images/products/roberts-diamond-bond-protective-shield.webp', null, false, 11),
  ('nairobi-haircare', 'Nairobi Professional Haircare', 'Professional Haircare Lines', 1400, true, 'Salon-grade moisture, protein, and styling essentials trusted in the chair.', 'https://images.unsplash.com/photo-1526947425960-945c6e72858f?auto=format&fit=crop&w=900&q=80', 'Mrs. Katie''s pick for moisture/protein balance between installs.', true, 12),
  ('design-essentials', 'Design Essentials & Matrix', 'Professional Haircare Lines', 1600, true, 'Professional lines for healthy hair maintenance between appointments.', 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=80', 'Used for silk press prep and healthy-hair maintenance.', true, 13),
  ('hot-tools', 'Hot Tools & Styling Essentials', 'Hot Tools & Styling Essentials', 2900, true, 'Flat irons, blow dryers, edge controls, mousses, and satin hair protection.', 'https://images.unsplash.com/photo-1522338242992-e1a54906a8da?auto=format&fit=crop&w=900&q=80', 'Alexis recommends pairing heat tools with a protectant every time.', true, 14),
  ('satin-protection', 'Satin Bonnets & Edge Wraps', 'Hot Tools & Styling Essentials', 1200, true, 'Protect your style overnight with satin essentials picked by your stylist.', 'https://images.unsplash.com/photo-1620331311520-246422fd82f9?auto=format&fit=crop&w=900&q=80', 'Mrs. Katie''s must-have for preserving braids and silk presses overnight.', true, 15)
on conflict (slug) do nothing;
