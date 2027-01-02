import { seedPosts, type BlogPost } from "@/lib/blog";
import { formatPrice, seedProducts, type Product } from "@/lib/products";
import { OutOfStockError, type AgentKey, type AuditEntry, type Customer, type DataProvider, type Order, type Subscriber } from "./types";
import { newId, newToken, normalizeEmail, sha256 } from "./util";

/**
 * In-memory fallback used when Supabase env vars are missing (local dev, CI builds).
 * Data lives on globalThis so every route module shares it, but it resets on restart.
 */
type Store = {
  customers: Customer[];
  subscribers: (Subscriber & { confirmToken: string | null })[];
  orders: Order[];
  /** Per order id: how many of each product it took off the stock count. */
  stockTaken: Record<string, Record<string, number>>;
  products: Product[];
  posts: BlogPost[];
  audit: (AuditEntry & { createdAt: string })[];
};

const g = globalThis as unknown as { __katiesMemoryStore?: Store };
function store(): Store {
  if (!g.__katiesMemoryStore) {
    g.__katiesMemoryStore = { customers: [], subscribers: [], orders: [], stockTaken: {}, products: seedProducts.map((p) => ({ ...p })), posts: seedPosts.map((p) => ({ ...p, source: p.source || "human" })), audit: [] };
  }
  return g.__katiesMemoryStore;
}

const now = () => new Date().toISOString();
const byNewest = <T extends { createdAt: string }>(a: T, b: T) => (a.createdAt < b.createdAt ? 1 : -1);
const stripToken = (sub: Subscriber & { confirmToken: string | null }): Subscriber => {
  const copy: Partial<typeof sub> = { ...sub };
  delete copy.confirmToken;
  return copy as Subscriber;
};

/** Takes an order's items off the stock counts, as far as they go, and remembers how many. */
function takeStock(order: Order) {
  const s = store();
  const taken: Record<string, number> = {};
  for (const i of order.items) {
    const p = s.products.find((x) => x.slug === i.productSlug);
    if (!p || p.stock === null) continue;
    const n = Math.min(p.stock, i.quantity);
    p.stock -= n;
    taken[p.slug] = (taken[p.slug] ?? 0) + n;
  }
  s.stockTaken[order.id] = taken;
}

function returnStock(order: Order) {
  const s = store();
  for (const [slug, n] of Object.entries(s.stockTaken[order.id] ?? {})) {
    const p = s.products.find((x) => x.slug === slug);
    if (p && p.stock !== null) p.stock += n;
  }
  delete s.stockTaken[order.id];
}

export const memoryProvider: DataProvider = {
  name: "memory",
  customers: {
    async upsertByEmail(input) {
      const s = store();
      const email = normalizeEmail(input.email);
      let c = s.customers.find((x) => x.email === email);
      if (!c) {
        c = { id: newId(), email, fullName: input.fullName ?? null, phone: input.phone ?? null, tags: input.tags ?? [], notes: null, source: input.source ?? null, createdAt: now(), lastVisitAt: null };
        s.customers.push(c);
      } else {
        c.fullName = input.fullName || c.fullName;
        c.phone = input.phone || c.phone;
        c.tags = Array.from(new Set([...c.tags, ...(input.tags ?? [])]));
      }
      return c;
    },
    async list(opts = {}) {
      const q = opts.search?.toLowerCase();
      return store()
        .customers.filter((c) => !q || [c.email, c.fullName, c.phone].some((v) => v?.toLowerCase().includes(q)))
        .sort(byNewest)
        .slice(0, opts.limit ?? 200);
    },
  },
  subscribers: {
    async subscribe({ email, source, tags, consentText, consentIp: _ip }) {
      void _ip; // memory mode does not keep IPs
      const s = store();
      const e = normalizeEmail(email);
      const existing = s.subscribers.find((x) => x.email === e);
      if (existing) {
        existing.tags = Array.from(new Set([...existing.tags, ...tags]));
        if (existing.status === "unsubscribed") {
          existing.status = "pending_confirmation";
          existing.confirmToken = newToken();
          existing.consentAt = now();
        }
        return { subscriber: stripToken(existing), confirmToken: existing.status === "pending_confirmation" ? existing.confirmToken : null, created: false };
      }
      const sub = { id: newId(), email: e, status: "pending_confirmation" as const, source, tags, consentAt: now(), consentText, confirmedAt: null, unsubscribedAt: null, confirmToken: newToken() };
      s.subscribers.push(sub);
      await memoryProvider.customers.upsertByEmail({ email: e, source, tags });
      return { subscriber: stripToken(sub), confirmToken: sub.confirmToken, created: true };
    },
    async confirm(token) {
      const sub = store().subscribers.find((x) => x.confirmToken === token);
      if (!sub) return null;
      sub.status = "active";
      sub.confirmedAt = now();
      sub.confirmToken = null;
      return stripToken(sub);
    },
    async unsubscribe(email) {
      const sub = store().subscribers.find((x) => x.email === normalizeEmail(email));
      if (!sub) return false;
      sub.status = "unsubscribed";
      sub.unsubscribedAt = now();
      return true;
    },
    async list(opts = {}) {
      return store()
        .subscribers.filter((x) => !opts.status || x.status === opts.status)
        .map(stripToken)
        .sort((a, b) => (a.consentAt < b.consentAt ? 1 : -1))
        .slice(0, opts.limit ?? 500);
    },
    async stats() {
      const out = { pending_confirmation: 0, active: 0, unsubscribed: 0 };
      store().subscribers.forEach((x) => (out[x.status] += 1));
      return out;
    },
  },
  orders: {
    async create(input) {
      const wanted: Record<string, number> = {};
      for (const i of input.items) wanted[i.productSlug] = (wanted[i.productSlug] ?? 0) + i.quantity;
      const short = store().products.flatMap((p) => (p.stock !== null && p.stock < (wanted[p.slug] ?? 0) ? [{ slug: p.slug, left: p.stock }] : []));
      if (short.length) throw new OutOfStockError(short);
      const c = await memoryProvider.customers.upsertByEmail(input.customer);
      const o: Order = { id: newId(), customerId: c.id, customerName: c.fullName, customerEmail: c.email, customerPhone: c.phone, status: "reserved", pickupDate: input.pickupDate, notes: input.notes, items: input.items, createdAt: now() };
      store().orders.push(o);
      takeStock(o);
      return o;
    },
    async list(opts = {}) {
      return store().orders.filter((o) => !opts.status || o.status === opts.status).sort(byNewest).slice(0, opts.limit ?? 200);
    },
    async listForEmail(email) {
      const e = normalizeEmail(email);
      return store().orders.filter((o) => o.customerEmail === e).sort(byNewest);
    },
    async updateStatus(id, status) {
      const o = store().orders.find((x) => x.id === id);
      if (!o) return null;
      if (status === "cancelled" && o.status !== "cancelled") returnStock(o);
      if (status !== "cancelled" && o.status === "cancelled") takeStock(o);
      o.status = status;
      return o;
    },
  },
  products: {
    async list(opts = {}) {
      return store().products.filter((p) => opts.includeHidden || !p.hidden);
    },
    async getBySlug(slug, opts = {}) {
      return store().products.find((p) => p.slug === slug && (opts.includeHidden || !p.hidden)) ?? null;
    },
    async create(slug, input) {
      const s = store();
      if (s.products.some((p) => p.slug === slug)) throw new Error(`Product ${slug} already exists`);
      const product = { ...input, slug, price: formatPrice(input.priceCents, input.priceFrom) };
      s.products.unshift(product);
      return product;
    },
    async update(slug, patch) {
      const s = store();
      const idx = s.products.findIndex((p) => p.slug === slug);
      if (idx < 0) return null;
      const next = { ...s.products[idx], ...patch };
      s.products[idx] = { ...next, price: formatPrice(next.priceCents, next.priceFrom) };
      return s.products[idx];
    },
    async uploadPhoto(bytes, type) {
      return `data:${type.contentType};base64,${Buffer.from(bytes).toString("base64")}`;
    },
  },
  blog: {
    async listPublished() {
      return store().posts.filter((p) => p.status === "published").sort((a, b) => (a.date < b.date ? 1 : -1));
    },
    async list(opts = {}) {
      return store().posts.filter((p) => !opts.status || p.status === opts.status);
    },
    async getBySlug(slug, opts = {}) {
      return store().posts.find((p) => p.slug === slug && (opts.includeUnpublished || p.status === "published")) ?? null;
    },
    async create(post) {
      store().posts.push(post);
      return post;
    },
    async update(slug, patch) {
      const s = store();
      const idx = s.posts.findIndex((p) => p.slug === slug);
      if (idx < 0) return null;
      s.posts[idx] = { ...s.posts[idx], ...patch, slug: s.posts[idx].slug };
      return s.posts[idx];
    },
  },
  agentKeys: {
    async verify(rawKey) {
      // Memory mode only supports the AGENT_API_KEY env key (handled in lib/agent-auth.ts).
      void sha256(rawKey);
      return null as AgentKey | null;
    },
  },
  audit: {
    async log(entry) {
      store().audit.push({ ...entry, createdAt: now() });
    },
  },
  async ping() {},
};
