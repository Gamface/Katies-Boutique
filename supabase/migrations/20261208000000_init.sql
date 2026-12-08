-- Katie's Hair Boutique: initial schema (Supabase / Postgres)
-- Apply with the Supabase CLI (`supabase db push`) or paste into the SQL editor.
-- Server routes write with the service role key; RLS below governs browser/anon access.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Profiles & roles (1:1 with auth.users)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  phone text,
  role text not null default 'customer' check (role in ('customer', 'staff', 'admin')),
  created_at timestamptz not null default now()
);

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role in ('staff', 'admin'));
$$;

-- ---------------------------------------------------------------------------
-- CRM customers (one per email; linked to a profile when they sign up)
-- ---------------------------------------------------------------------------
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(email)),
  full_name text,
  phone text,
  profile_id uuid references public.profiles (id) on delete set null,
  tags text[] not null default '{}',
  notes text,
  source text,
  last_visit_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists customers_profile_idx on public.customers (profile_id);

-- New auth user -> profile row, and link any existing CRM customer with the same email.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, lower(new.email), new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do nothing;

  insert into public.customers (email, full_name, profile_id, source)
  values (lower(new.email), new.raw_user_meta_data ->> 'full_name', new.id, 'signup')
  on conflict (email) do update set profile_id = excluded.profile_id,
    full_name = coalesce(public.customers.full_name, excluded.full_name);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Bookings (custom booking requests; staff confirm)
-- follow_up_due_at drives 4-8 week maintenance / takedown reminder emails.
-- ---------------------------------------------------------------------------
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers (id) on delete cascade,
  service_slug text,
  service_name text not null,
  bundle_name text,
  stylist_preference text,
  preferred_date date not null,
  preferred_time time not null,
  status text not null default 'requested' check (status in ('requested', 'confirmed', 'completed', 'cancelled', 'no_show')),
  notes text,
  hair_needed boolean not null default false,
  reminder_opt_in boolean not null default false,
  maintenance_weeks int,
  follow_up_due_at timestamptz,
  follow_up_sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists bookings_customer_idx on public.bookings (customer_id);
create index if not exists bookings_date_idx on public.bookings (preferred_date);
create index if not exists bookings_follow_up_idx on public.bookings (follow_up_due_at) where follow_up_sent_at is null;

-- ---------------------------------------------------------------------------
-- Reserve-for-pickup orders
-- ---------------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers (id) on delete cascade,
  booking_id uuid references public.bookings (id) on delete set null,
  status text not null default 'reserved' check (status in ('reserved', 'ready', 'picked_up', 'cancelled')),
  pickup_date date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists orders_customer_idx on public.orders (customer_id);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_slug text not null,
  name text not null,
  quantity int not null default 1 check (quantity between 1 and 50),
  variant text,
  price_label text
);
create index if not exists order_items_order_idx on public.order_items (order_id);

-- ---------------------------------------------------------------------------
-- Newsletter (double opt-in + consent log)
-- ---------------------------------------------------------------------------
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(email)),
  customer_id uuid references public.customers (id) on delete set null,
  status text not null default 'pending_confirmation' check (status in ('pending_confirmation', 'active', 'unsubscribed')),
  source text not null default 'website',
  tags text[] not null default '{}',
  consent_at timestamptz not null default now(),
  consent_text text not null,
  consent_ip text, -- request IP at signup, kept as proof of consent
  confirm_token text unique,
  confirmed_at timestamptz,
  unsubscribed_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Blog + AI agent API keys + audit log
-- ---------------------------------------------------------------------------
create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  body text[] not null default '{}',
  tags text[] not null default '{}',
  status text not null default 'draft' check (status in ('draft', 'review', 'scheduled', 'published')),
  author text,
  source text not null default 'human' check (source in ('human', 'agent')),
  seo_title text,
  seo_description text,
  post_date date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.agent_api_keys (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  key_hash text not null unique, -- sha256 hex of the raw key; raw key is never stored
  scopes text[] not null default '{blog:read,blog:write}',
  created_at timestamptz not null default now(),
  last_used_at timestamptz,
  revoked_at timestamptz
);

create table if not exists public.audit_log (
  id bigint generated always as identity primary key,
  actor_type text not null check (actor_type in ('agent', 'staff', 'system', 'customer')),
  actor_id text,
  action text not null,
  entity text not null,
  entity_id text,
  payload jsonb,
  created_at timestamptz not null default now()
);

-- Only staff (or the service role, where auth.uid() is null) may change a role.
create or replace function public.prevent_role_escalation()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.role is distinct from old.role and auth.uid() is not null and not public.is_staff() then
    raise exception 'only staff can change roles';
  end if;
  return new;
end;
$$;
drop trigger if exists profiles_role_guard on public.profiles;
create trigger profiles_role_guard before update on public.profiles
  for each row execute function public.prevent_role_escalation();

-- ---------------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['customers', 'bookings', 'orders', 'blog_posts'] loop
    execute format('drop trigger if exists touch_%1$s on public.%1$s', t);
    execute format('create trigger touch_%1$s before update on public.%1$s for each row execute function public.touch_updated_at()', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- Public site forms go through server routes using the service role, so anon
-- has no direct insert access. Customers can read their own records; staff
-- (profiles.role in staff/admin) can manage everything.
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.customers enable row level security;
alter table public.bookings enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.blog_posts enable row level security;
alter table public.agent_api_keys enable row level security;
alter table public.audit_log enable row level security;

-- profiles
drop policy if exists "profiles: self read" on public.profiles;
create policy "profiles: self read" on public.profiles for select using (id = auth.uid() or public.is_staff());
drop policy if exists "profiles: self update" on public.profiles;
create policy "profiles: self update" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
drop policy if exists "profiles: staff manage" on public.profiles;
create policy "profiles: staff manage" on public.profiles for all using (public.is_staff()) with check (public.is_staff());

-- customers
drop policy if exists "customers: self read" on public.customers;
create policy "customers: self read" on public.customers for select using (profile_id = auth.uid());
drop policy if exists "customers: staff manage" on public.customers;
create policy "customers: staff manage" on public.customers for all using (public.is_staff()) with check (public.is_staff());

-- bookings
drop policy if exists "bookings: self read" on public.bookings;
create policy "bookings: self read" on public.bookings for select
  using (exists (select 1 from public.customers c where c.id = customer_id and c.profile_id = auth.uid()));
drop policy if exists "bookings: staff manage" on public.bookings;
create policy "bookings: staff manage" on public.bookings for all using (public.is_staff()) with check (public.is_staff());

-- orders + items
drop policy if exists "orders: self read" on public.orders;
create policy "orders: self read" on public.orders for select
  using (exists (select 1 from public.customers c where c.id = customer_id and c.profile_id = auth.uid()));
drop policy if exists "orders: staff manage" on public.orders;
create policy "orders: staff manage" on public.orders for all using (public.is_staff()) with check (public.is_staff());

drop policy if exists "order_items: self read" on public.order_items;
create policy "order_items: self read" on public.order_items for select
  using (exists (
    select 1 from public.orders o join public.customers c on c.id = o.customer_id
    where o.id = order_id and c.profile_id = auth.uid()
  ));
drop policy if exists "order_items: staff manage" on public.order_items;
create policy "order_items: staff manage" on public.order_items for all using (public.is_staff()) with check (public.is_staff());

-- newsletter (staff only; public signups go through /api/newsletter)
drop policy if exists "newsletter: staff manage" on public.newsletter_subscribers;
create policy "newsletter: staff manage" on public.newsletter_subscribers for all using (public.is_staff()) with check (public.is_staff());

-- blog: anyone can read published posts; staff manage
drop policy if exists "blog: public read published" on public.blog_posts;
create policy "blog: public read published" on public.blog_posts for select using (status = 'published' or public.is_staff());
drop policy if exists "blog: staff manage" on public.blog_posts;
create policy "blog: staff manage" on public.blog_posts for all using (public.is_staff()) with check (public.is_staff());

-- agent keys & audit log: staff read only (writes via service role)
drop policy if exists "agent keys: staff read" on public.agent_api_keys;
create policy "agent keys: staff read" on public.agent_api_keys for select using (public.is_staff());
drop policy if exists "audit: staff read" on public.audit_log;
create policy "audit: staff read" on public.audit_log for select using (public.is_staff());
