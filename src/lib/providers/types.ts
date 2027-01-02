import type { BlogPost } from "@/lib/blog";
import type { PhotoType } from "@/lib/product-photo";
import type { Product, ProductInput } from "@/lib/products";

export type SubscriberStatus = "pending_confirmation" | "active" | "unsubscribed";
export type OrderStatus = "reserved" | "ready" | "picked_up" | "cancelled";

export const orderStatuses: OrderStatus[] = ["reserved", "ready", "picked_up", "cancelled"];

export type Customer = {
  id: string;
  email: string;
  fullName: string | null;
  phone: string | null;
  tags: string[];
  notes: string | null;
  source: string | null;
  createdAt: string;
  lastVisitAt: string | null;
};

export type CustomerInput = { email: string; fullName?: string | null; phone?: string | null; tags?: string[]; source?: string };

export type Subscriber = {
  id: string;
  email: string;
  status: SubscriberStatus;
  source: string;
  tags: string[];
  consentAt: string;
  consentText: string;
  confirmedAt: string | null;
  unsubscribedAt: string | null;
};

export type SubscribeResult = { subscriber: Subscriber; confirmToken: string | null; created: boolean };

export type OrderItem = { productSlug: string; name: string; quantity: number; variant: string | null; priceLabel: string | null };

export type Order = {
  id: string;
  customerId: string;
  customerName: string | null;
  customerEmail: string | null;
  customerPhone: string | null;
  status: OrderStatus;
  pickupDate: string | null;
  notes: string | null;
  items: OrderItem[];
  createdAt: string;
};

export type OrderInput = { customer: CustomerInput; pickupDate: string | null; notes: string | null; items: OrderItem[] };

/** Thrown by orders.create when the shop has fewer than the customer asked for. Nothing is saved. */
export class OutOfStockError extends Error {
  constructor(readonly short: { slug: string; left: number }[]) {
    super("out_of_stock");
  }
}

export type AuditEntry = { actorType: "agent" | "staff" | "system" | "customer"; actorId: string | null; action: string; entity: string; entityId: string | null; payload?: unknown };

export type AgentKey = { id: string; name: string; scopes: string[] };

export interface DataProvider {
  readonly name: "supabase" | "memory";
  customers: {
    upsertByEmail(input: CustomerInput): Promise<Customer>;
    list(opts?: { search?: string; limit?: number }): Promise<Customer[]>;
  };
  subscribers: {
    subscribe(input: { email: string; source: string; tags: string[]; consentText: string; consentIp?: string | null }): Promise<SubscribeResult>;
    confirm(token: string): Promise<Subscriber | null>;
    unsubscribe(email: string): Promise<boolean>;
    list(opts?: { status?: SubscriberStatus; limit?: number }): Promise<Subscriber[]>;
    stats(): Promise<Record<SubscriberStatus, number>>;
  };
  orders: {
    /** Takes the items off the stock counts. Throws OutOfStockError when there aren't enough. */
    create(input: OrderInput): Promise<Order>;
    list(opts?: { status?: OrderStatus; limit?: number }): Promise<Order[]>;
    listForEmail(email: string): Promise<Order[]>;
    /** Cancelling puts the items back in stock; un-cancelling takes them off again. */
    updateStatus(id: string, status: OrderStatus): Promise<Order | null>;
  };
  products: {
    /** Newest first, with the starter products last. Hidden ones are left out unless asked for. */
    list(opts?: { includeHidden?: boolean }): Promise<Product[]>;
    getBySlug(slug: string, opts?: { includeHidden?: boolean }): Promise<Product | null>;
    create(slug: string, input: ProductInput): Promise<Product>;
    update(slug: string, patch: Partial<ProductInput>): Promise<Product | null>;
    /** Stores a photo and returns its public URL. */
    uploadPhoto(bytes: Uint8Array, type: PhotoType): Promise<string>;
  };
  blog: {
    listPublished(): Promise<BlogPost[]>;
    list(opts?: { status?: BlogPost["status"] }): Promise<BlogPost[]>;
    getBySlug(slug: string, opts?: { includeUnpublished?: boolean }): Promise<BlogPost | null>;
    create(post: BlogPost): Promise<BlogPost>;
    update(slug: string, patch: Partial<BlogPost>): Promise<BlogPost | null>;
  };
  agentKeys: {
    verify(rawKey: string): Promise<AgentKey | null>;
  };
  audit: {
    log(entry: AuditEntry): Promise<void>;
  };
  /** One tiny read. The daily cron calls it so a free Supabase project never pauses for inactivity. */
  ping(): Promise<void>;
}
