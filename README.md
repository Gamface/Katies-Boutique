# Katie's Hair Boutique & Beauty Supplies

Website for Katie's Hair Boutique & Beauty Supplies (https://www.katieshairboutique.com), 1071 Portland Ave, Rochester, NY 14621.
A reserve-for-pickup beauty supply shop, newsletter, customer accounts and a staff admin/CRM. Appointments are booked
in **Square Appointments** (the Book buttons go to `NEXT_PUBLIC_BOOKING_URL`); Square sends confirmations and reminders.

**Stack:** Next.js 15 (App Router, React 19) · TypeScript · Tailwind CSS · Supabase (Postgres, Auth, RLS; self-hostable) · zustand.

## Quick start

```bash
npm install
cp .env.example .env.local   # optional: runs in demo mode without it
npm run dev                  # http://localhost:3000
```

Without Supabase env vars the site runs in **demo mode**: data lives in memory and resets on restart,
and `/admin` is open in dev only. Everything else (cart, pickup orders, newsletter) works so you can click through.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |
| `npm test` | Unit tests (Vitest) |
| `node scripts/generate-seed.mjs` | Regenerate `supabase/seed.sql` from `src/lib/blog.ts` |
| `node scripts/create-agent-key.mjs "name"` | Create a hashed API key for the blog agent |

## Configuration

All settings are in `.env.example` (copy to `.env.local`; never commit real keys). Business details,
hours and SEO data live in `src/lib/site.ts`; services and bundles in `src/lib/data.ts`.
Products are added and edited by staff in `/admin/products`.

**Before launch, fill in the TODOs:** Google review link, social profile URLs,
exact map coordinates (`site.geo`), and real product/gallery photos (currently Unsplash placeholders).
Have the privacy policy and terms reviewed.

## Backend

See [SUPABASE.md](SUPABASE.md) for database setup, making the stylists admins, email, Listmonk and cron.

- `src/lib/providers/` is the data layer (`supabase` or in-memory `memory`). Pages and API routes only call `getDataProvider()`.
- `supabase/migrations/` holds the schema and Row Level Security policies.
- Public forms post to `/api/orders` and `/api/newsletter` (validated, honeypot, rate limited).
- `/admin` requires a Supabase user whose `profiles.role` is `staff` or `admin`.

### Blog: single source of truth

Published posts live in the **`blog_posts` table**. `src/lib/blog.ts` holds only the launch seed posts, which become
`supabase/seed.sql`; in demo mode they are loaded into memory. There is no MDX `content/` folder (if you have an
empty `content/blog/` locally, you can delete it). New posts come from staff or the agent API and are published from `/admin/blog`.

### Blog agent API

`GET /api/agent/blog/capabilities` describes it. Agents authenticate with `Authorization: Bearer <key>`,
can create drafts and move them to review, and are rate limited and audit logged. Only staff can publish.
In production, requests are rejected unless a key is configured.

## Deploy

Works on any Node host (Vercel, Netlify, Render, a VPS with `npm run build && npm start`).

1. Set the env vars from `.env.example` in the host (at least the Supabase three, `NEXT_PUBLIC_SITE_URL`, email settings, `NEWSLETTER_SECRET`, `CRON_SECRET`).
2. In Supabase Auth settings, set the Site URL and add `https://<domain>/auth/callback` as a redirect URL.
3. Schedule a daily `GET /api/cron/daily` with `Authorization: Bearer $CRON_SECRET` (see DEPLOY.md). It keeps a Free-plan Supabase project from pausing in a quiet week.
4. Set `NEXT_PUBLIC_BOOKING_URL` to the Square Appointments booking link.
5. Point the Google Business Profile website and the counter QR code (`/review`) at the domain.

Note: the in-memory rate limiter is per server instance. On multi-instance hosting it is best-effort.

## CI

`.github/workflows/ci.yml` runs lint, typecheck, unit tests, a production build and `npm audit` (fails on high or critical production advisories) on every PR and push to `main`.
