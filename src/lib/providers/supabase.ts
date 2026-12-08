import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { BlogPost } from "@/lib/blog";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import type { Booking, BookingStatus, Customer, CustomerInput, DataProvider, Order, OrderStatus, Subscriber } from "./types";
import { newToken, normalizeEmail, sha256 } from "./util";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = Record<string, any>;

function db(): SupabaseClient {
  const client = createSupabaseAdminClient();
  if (!client) throw new Error("Supabase service role is not configured");
  return client;
}

// Throws on error. Callers using maybeSingle() cast the result to `Row | null` explicitly.
function check<T>(res: { data: T; error: { message: string } | null }): NonNullable<T> {
  if (res.error) throw new Error(`Supabase: ${res.error.message}`);
  return res.data as NonNullable<T>;
}

const toCustomer = (r: Row): Customer => ({
  id: r.id,
  email: r.email,
  fullName: r.full_name,
  phone: r.phone,
  tags: r.tags ?? [],
  notes: r.notes,
  source: r.source,
  createdAt: r.created_at,
  lastVisitAt: r.last_visit_at,
});

const toSubscriber = (r: Row): Subscriber => ({
  id: r.id,
  email: r.email,
  status: r.status,
  source: r.source,
  tags: r.tags ?? [],
  consentAt: r.consent_at,
  consentText: r.consent_text,
  confirmedAt: r.confirmed_at,
  unsubscribedAt: r.unsubscribed_at,
});

const BOOKING_SELECT = "*, customer:customers(full_name, email, phone)";
const toBooking = (r: Row): Booking => ({
  id: r.id,
  customerId: r.customer_id,
  customerName: r.customer?.full_name ?? null,
  customerEmail: r.customer?.email ?? null,
  customerPhone: r.customer?.phone ?? null,
  serviceSlug: r.service_slug,
  serviceName: r.service_name,
  bundleName: r.bundle_name,
  stylistPreference: r.stylist_preference,
  preferredDate: r.preferred_date,
  preferredTime: String(r.preferred_time ?? "").slice(0, 5),
  status: r.status,
  notes: r.notes,
  hairNeeded: r.hair_needed,
  reminderOptIn: r.reminder_opt_in,
  maintenanceWeeks: r.maintenance_weeks,
  followUpDueAt: r.follow_up_due_at,
  followUpSentAt: r.follow_up_sent_at,
  createdAt: r.created_at,
});

const ORDER_SELECT = "*, customer:customers(full_name, email, phone), order_items(*)";
const toOrder = (r: Row): Order => ({
  id: r.id,
  customerId: r.customer_id,
  customerName: r.customer?.full_name ?? null,
  customerEmail: r.customer?.email ?? null,
  customerPhone: r.customer?.phone ?? null,
  status: r.status,
  pickupDate: r.pickup_date,
  notes: r.notes,
  items: (r.order_items ?? []).map((i: Row) => ({ productSlug: i.product_slug, name: i.name, quantity: i.quantity, variant: i.variant, priceLabel: i.price_label })),
  createdAt: r.created_at,
});

const toPost = (r: Row): BlogPost => ({
  slug: r.slug,
  title: r.title,
  excerpt: r.excerpt ?? "",
  date: r.post_date ?? String(r.created_at).slice(0, 10),
  author: r.author ?? "Katie's Hair Boutique",
  status: r.status,
  tags: r.tags ?? [],
  body: r.body ?? [],
  source: r.source ?? "human",
});

const fromPost = (p: Partial<BlogPost>): Row => {
  const out: Row = {};
  if (p.slug !== undefined) out.slug = p.slug;
  if (p.title !== undefined) out.title = p.title;
  if (p.excerpt !== undefined) out.excerpt = p.excerpt;
  if (p.date !== undefined) out.post_date = p.date;
  if (p.author !== undefined) out.author = p.author;
  if (p.status !== undefined) out.status = p.status;
  if (p.tags !== undefined) out.tags = p.tags;
  if (p.body !== undefined) out.body = p.body;
  if (p.source !== undefined) out.source = p.source;
  return out;
};

async function upsertCustomer(input: CustomerInput): Promise<Customer> {
  const email = normalizeEmail(input.email);
  const existing = check(await db().from("customers").select("*").eq("email", email).maybeSingle()) as Row | null;
  if (existing) {
    const patch: Row = { tags: Array.from(new Set([...(existing.tags ?? []), ...(input.tags ?? [])])) };
    if (input.fullName) patch.full_name = input.fullName;
    if (input.phone) patch.phone = input.phone;
    return toCustomer(check(await db().from("customers").update(patch).eq("id", existing.id).select("*").single()));
  }
  return toCustomer(
    check(
      await db()
        .from("customers")
        .insert({ email, full_name: input.fullName ?? null, phone: input.phone ?? null, tags: input.tags ?? [], source: input.source ?? null })
        .select("*")
        .single(),
    ),
  );
}

async function customerIdsForEmail(email: string): Promise<string[]> {
  const rows = check(await db().from("customers").select("id").eq("email", normalizeEmail(email))) as Row[];
  return rows.map((r) => r.id);
}

export const supabaseProvider: DataProvider = {
  name: "supabase",
  customers: {
    upsertByEmail: upsertCustomer,
    async list(opts = {}) {
      let q = db().from("customers").select("*").order("created_at", { ascending: false }).limit(opts.limit ?? 200);
      if (opts.search) {
        const s = opts.search.replace(/[%,()]/g, "");
        q = q.or(`email.ilike.%${s}%,full_name.ilike.%${s}%,phone.ilike.%${s}%`);
      }
      return (check(await q) as Row[]).map(toCustomer);
    },
  },
  subscribers: {
    async subscribe({ email, source, tags, consentText, consentIp = null }) {
      const e = normalizeEmail(email);
      const customer = await upsertCustomer({ email: e, source, tags });
      const existing = check(await db().from("newsletter_subscribers").select("*").eq("email", e).maybeSingle()) as Row | null;
      if (existing) {
        const patch: Row = { tags: Array.from(new Set([...(existing.tags ?? []), ...tags])) };
        let token: string | null = existing.status === "pending_confirmation" ? existing.confirm_token : null;
        if (existing.status === "unsubscribed") {
          token = newToken();
          Object.assign(patch, { status: "pending_confirmation", confirm_token: token, consent_at: new Date().toISOString(), consent_text: consentText, consent_ip: consentIp, unsubscribed_at: null });
        }
        const row = check(await db().from("newsletter_subscribers").update(patch).eq("id", existing.id).select("*").single());
        return { subscriber: toSubscriber(row), confirmToken: token, created: false };
      }
      const token = newToken();
      const row = check(
        await db()
          .from("newsletter_subscribers")
          .insert({ email: e, source, tags, consent_text: consentText, consent_ip: consentIp, confirm_token: token, customer_id: customer.id })
          .select("*")
          .single(),
      );
      return { subscriber: toSubscriber(row), confirmToken: token, created: true };
    },
    async confirm(token) {
      const rows = check(
        await db()
          .from("newsletter_subscribers")
          .update({ status: "active", confirmed_at: new Date().toISOString(), confirm_token: null })
          .eq("confirm_token", token)
          .select("*"),
      ) as Row[];
      return rows[0] ? toSubscriber(rows[0]) : null;
    },
    async unsubscribe(email) {
      const rows = check(
        await db()
          .from("newsletter_subscribers")
          .update({ status: "unsubscribed", unsubscribed_at: new Date().toISOString(), confirm_token: null })
          .eq("email", normalizeEmail(email))
          .select("id"),
      ) as Row[];
      return rows.length > 0;
    },
    async list(opts = {}) {
      let q = db().from("newsletter_subscribers").select("*").order("consent_at", { ascending: false }).limit(opts.limit ?? 500);
      if (opts.status) q = q.eq("status", opts.status);
      return (check(await q) as Row[]).map(toSubscriber);
    },
    async stats() {
      const out = { pending_confirmation: 0, active: 0, unsubscribed: 0 };
      for (const status of Object.keys(out) as (keyof typeof out)[]) {
        const res = await db().from("newsletter_subscribers").select("id", { count: "exact", head: true }).eq("status", status);
        if (res.error) throw new Error(`Supabase: ${res.error.message}`);
        out[status] = res.count ?? 0;
      }
      return out;
    },
  },
  bookings: {
    async create(input) {
      const c = await upsertCustomer(input.customer);
      const row = check(
        await db()
          .from("bookings")
          .insert({
            customer_id: c.id,
            service_slug: input.serviceSlug,
            service_name: input.serviceName,
            bundle_name: input.bundleName,
            stylist_preference: input.stylistPreference,
            preferred_date: input.preferredDate,
            preferred_time: input.preferredTime,
            notes: input.notes,
            hair_needed: input.hairNeeded,
            reminder_opt_in: input.reminderOptIn,
            maintenance_weeks: input.maintenanceWeeks,
            follow_up_due_at: input.followUpDueAt,
          })
          .select(BOOKING_SELECT)
          .single(),
      );
      return toBooking(row);
    },
    async list(opts = {}) {
      let q = db().from("bookings").select(BOOKING_SELECT).order("preferred_date", { ascending: true }).limit(opts.limit ?? 200);
      if (opts.status) q = q.eq("status", opts.status);
      return (check(await q) as Row[]).map(toBooking);
    },
    async listForEmail(email) {
      const ids = await customerIdsForEmail(email);
      if (!ids.length) return [];
      return (check(await db().from("bookings").select(BOOKING_SELECT).in("customer_id", ids).order("preferred_date", { ascending: false })) as Row[]).map(toBooking);
    },
    async updateStatus(id, status: BookingStatus) {
      const rows = check(await db().from("bookings").update({ status }).eq("id", id).select(BOOKING_SELECT)) as Row[];
      if (rows[0] && status === "completed") {
        await db().from("customers").update({ last_visit_at: new Date().toISOString() }).eq("id", rows[0].customer_id);
      }
      return rows[0] ? toBooking(rows[0]) : null;
    },
    async dueFollowUps(at) {
      const rows = check(
        await db()
          .from("bookings")
          .select(BOOKING_SELECT)
          .eq("reminder_opt_in", true)
          .is("follow_up_sent_at", null)
          .neq("status", "cancelled")
          .lte("follow_up_due_at", at.toISOString())
          .limit(100),
      ) as Row[];
      return rows.map(toBooking);
    },
    async markFollowUpSent(id) {
      check(await db().from("bookings").update({ follow_up_sent_at: new Date().toISOString() }).eq("id", id));
    },
  },
  orders: {
    async create(input) {
      const c = await upsertCustomer(input.customer);
      const order = check(
        await db().from("orders").insert({ customer_id: c.id, pickup_date: input.pickupDate, notes: input.notes }).select("id").single(),
      ) as Row;
      check(
        await db()
          .from("order_items")
          .insert(input.items.map((i) => ({ order_id: order.id, product_slug: i.productSlug, name: i.name, quantity: i.quantity, variant: i.variant, price_label: i.priceLabel }))),
      );
      return toOrder(check(await db().from("orders").select(ORDER_SELECT).eq("id", order.id).single()));
    },
    async list(opts = {}) {
      let q = db().from("orders").select(ORDER_SELECT).order("created_at", { ascending: false }).limit(opts.limit ?? 200);
      if (opts.status) q = q.eq("status", opts.status);
      return (check(await q) as Row[]).map(toOrder);
    },
    async listForEmail(email) {
      const ids = await customerIdsForEmail(email);
      if (!ids.length) return [];
      return (check(await db().from("orders").select(ORDER_SELECT).in("customer_id", ids).order("created_at", { ascending: false })) as Row[]).map(toOrder);
    },
    async updateStatus(id, status: OrderStatus) {
      const rows = check(await db().from("orders").update({ status }).eq("id", id).select(ORDER_SELECT)) as Row[];
      return rows[0] ? toOrder(rows[0]) : null;
    },
  },
  blog: {
    async listPublished() {
      return (check(await db().from("blog_posts").select("*").eq("status", "published").order("post_date", { ascending: false })) as Row[]).map(toPost);
    },
    async list(opts = {}) {
      let q = db().from("blog_posts").select("*").order("created_at", { ascending: false });
      if (opts.status) q = q.eq("status", opts.status);
      return (check(await q) as Row[]).map(toPost);
    },
    async getBySlug(slug, opts = {}) {
      let q = db().from("blog_posts").select("*").eq("slug", slug);
      if (!opts.includeUnpublished) q = q.eq("status", "published");
      const row = check(await q.maybeSingle()) as Row | null;
      return row ? toPost(row) : null;
    },
    async create(post) {
      return toPost(check(await db().from("blog_posts").insert(fromPost(post)).select("*").single()));
    },
    async update(slug, patch) {
      const row = fromPost(patch);
      delete row.slug;
      const rows = check(await db().from("blog_posts").update(row).eq("slug", slug).select("*")) as Row[];
      return rows[0] ? toPost(rows[0]) : null;
    },
  },
  agentKeys: {
    async verify(rawKey) {
      const row = check(
        await db().from("agent_api_keys").select("id, name, scopes").eq("key_hash", sha256(rawKey)).is("revoked_at", null).maybeSingle(),
      ) as Row | null;
      if (!row) return null;
      await db().from("agent_api_keys").update({ last_used_at: new Date().toISOString() }).eq("id", row.id);
      return { id: row.id, name: row.name, scopes: row.scopes ?? [] };
    },
  },
  audit: {
    async log(entry) {
      const res = await db()
        .from("audit_log")
        .insert({ actor_type: entry.actorType, actor_id: entry.actorId, action: entry.action, entity: entry.entity, entity_id: entry.entityId, payload: entry.payload ?? null });
      if (res.error) console.error("[audit] failed to write audit log", res.error.message);
    },
  },
};
