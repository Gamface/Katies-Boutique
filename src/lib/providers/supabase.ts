import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { BlogPost } from "@/lib/blog";
import { formatPrice, type Product, type ProductInput } from "@/lib/products";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { OutOfStockError, type Customer, type CustomerInput, type DataProvider, type Order, type OrderStatus, type Subscriber } from "./types";
import { newId, newToken, normalizeEmail, sha256 } from "./util";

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

const PRODUCT_PHOTO_BUCKET = "product-images";

const toProduct = (r: Row): Product => ({
  slug: r.slug,
  name: r.name,
  category: r.category,
  priceCents: r.price_cents,
  priceFrom: r.price_from,
  price: formatPrice(r.price_cents, r.price_from),
  description: r.description,
  image: r.image_url,
  stylistPick: r.stylist_pick,
  usedInSalon: r.used_in_salon,
  hidden: r.hidden,
  stock: r.stock ?? null,
});

const fromProduct = (p: Partial<ProductInput>): Row => {
  const out: Row = {};
  if (p.name !== undefined) out.name = p.name;
  if (p.category !== undefined) out.category = p.category;
  if (p.priceCents !== undefined) out.price_cents = p.priceCents;
  if (p.priceFrom !== undefined) out.price_from = p.priceFrom;
  if (p.description !== undefined) out.description = p.description;
  if (p.image !== undefined) out.image_url = p.image;
  if (p.stylistPick !== undefined) out.stylist_pick = p.stylistPick;
  if (p.usedInSalon !== undefined) out.used_in_salon = p.usedInSalon;
  if (p.hidden !== undefined) out.hidden = p.hidden;
  if (p.stock !== undefined) out.stock = p.stock;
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
  orders: {
    async create(input) {
      const c = await upsertCustomer(input.customer);
      const placed = await db().rpc("place_order", {
        p_customer_id: c.id,
        p_pickup_date: input.pickupDate,
        p_notes: input.notes,
        p_items: input.items.map((i) => ({ product_slug: i.productSlug, name: i.name, quantity: i.quantity, variant: i.variant, price_label: i.priceLabel })),
      });
      if (placed.error?.message === "out_of_stock") throw new OutOfStockError(JSON.parse(placed.error.details));
      return toOrder(check(await db().from("orders").select(ORDER_SELECT).eq("id", check(placed)).single()));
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
      const found = check(await db().rpc("set_order_status", { p_order_id: id, p_status: status }));
      return found ? toOrder(check(await db().from("orders").select(ORDER_SELECT).eq("id", id).single())) : null;
    },
  },
  products: {
    async list(opts = {}) {
      let q = db().from("products").select("*").order("sort_order").order("created_at", { ascending: false });
      if (!opts.includeHidden) q = q.eq("hidden", false);
      return (check(await q) as Row[]).map(toProduct);
    },
    async getBySlug(slug, opts = {}) {
      let q = db().from("products").select("*").eq("slug", slug);
      if (!opts.includeHidden) q = q.eq("hidden", false);
      const row = check(await q.maybeSingle()) as Row | null;
      return row ? toProduct(row) : null;
    },
    async create(slug, input) {
      return toProduct(check(await db().from("products").insert({ slug, ...fromProduct(input) }).select("*").single()));
    },
    async update(slug, patch) {
      const rows = check(await db().from("products").update(fromProduct(patch)).eq("slug", slug).select("*")) as Row[];
      return rows[0] ? toProduct(rows[0]) : null;
    },
    async uploadPhoto(bytes, type) {
      const bucket = db().storage.from(PRODUCT_PHOTO_BUCKET);
      const path = `${newId()}.${type.ext}`; // new name per upload, so a replaced photo is never served from an old cache
      const { error } = await bucket.upload(path, bytes, { contentType: type.contentType, cacheControl: "31536000" });
      if (error) throw new Error(`Supabase storage: ${error.message}`);
      return bucket.getPublicUrl(path).data.publicUrl;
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
  async ping() {
    const res = await db().from("customers").select("id", { head: true, count: "exact" }).limit(1);
    if (res.error) throw new Error(`Supabase: ${res.error.message}`);
  },
};
