# Backend setup (Supabase)

The site reads and writes through a small provider layer (`src/lib/providers/*`).
With no Supabase env vars it runs on an **in-memory** provider (demo mode), so `npm run build` and local dev always work.

## 1. Create the database

1. Create a Supabase project (hosted at supabase.com, or self-hosted with Docker).
2. Run the migrations: either `supabase db push` with the Supabase CLI, or paste each file into the SQL editor
   and run it, in this order:
   1. `supabase/migrations/20261208000000_init.sql`
   2. `supabase/migrations/20261225000000_products.sql` (shop products, plus the `product-images` storage bucket for photos).
      If your database is already set up, run just this one, and run it **before** deploying the matching site version.
   3. `supabase/migrations/20270102000000_product_stock.sql` (stock counts). Also run this **before** deploying the matching site version.
3. Seed the launch blog posts: paste `supabase/seed.sql` (regenerate with `node scripts/generate-seed.mjs`).

## 2. Configure env

Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
and `SUPABASE_SERVICE_ROLE_KEY` (server-only, never expose it). Restart `npm run dev`.

In Supabase Auth settings, set the Site URL to your domain and add `<site>/auth/callback` as a redirect URL.

## 3. Make the stylists staff

Sign up at `/signup` with Mrs. Katie's and Alexis's emails, then in the SQL editor:

```sql
update public.profiles set role = 'admin' where email in ('katie@example.com', 'alexis@example.com');
```

They can then open `/admin` (pickup orders, products, customers, newsletter, blog publishing, and a link to Square for appointments).

## 4. Optional services

| Feature | Env | Notes |
|---|---|---|
| Transactional email | `EMAIL_PROVIDER=resend`, `RESEND_API_KEY`, `EMAIL_FROM` | Default `console` just logs emails. |
| Newsletter campaigns | `LISTMONK_*` | Confirmed subscribers sync to self-hosted Listmonk. DB stays the consent record. |
| Keep the database awake | `CRON_SECRET` | Call `GET /api/cron/daily` daily with `Authorization: Bearer $CRON_SECRET`. Supabase pauses Free-plan projects with too little activity in a week. |
| Blog agent | `AGENT_API_KEY` or `node scripts/create-agent-key.mjs` | Agents create drafts and move them to review; only staff publish. |

## Data model

`profiles` (role) · `customers` (CRM, one per email) · `orders` + `order_items`
(reserve for pickup) · `products` (managed in `/admin/products`; optional `stock` count, lowered by `place_order()`; photos in the public `product-images` bucket) · `newsletter_subscribers` (double opt-in, consent text/time) · `blog_posts` · `agent_api_keys`
(sha256 hashes) · `audit_log`. RLS is on for every table: customers read their own orders, staff manage
everything, anon can read published posts and visible products only. Public forms write through server routes with the service role.
