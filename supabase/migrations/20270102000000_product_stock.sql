-- Katie's Hair Boutique: optional stock counts on shop products
-- Run after 20261225000000_products.sql, and before deploying the matching site version. Safe to run again.

alter table public.products add column if not exists stock int check (stock >= 0); -- null = not counted, never sells out
-- How many this order line took off the count, so cancelling the order puts back exactly that many.
alter table public.order_items add column if not exists stock_taken int not null default 0;

-- Places a pickup order and takes its items off the counts in one step, so two customers can't both get the last one.
-- If anything is short, nothing is saved and the error detail lists what is left: [{"slug": "...", "left": 1}].
create or replace function public.place_order(p_customer_id uuid, p_pickup_date date, p_notes text, p_items jsonb)
returns uuid
language plpgsql
set search_path = public
as $$
declare
  v_order uuid;
  v_short jsonb;
begin
  -- Always lock products in slug order, so two orders can't block each other.
  perform 1 from products where slug in (select i->>'product_slug' from jsonb_array_elements(p_items) i) order by slug for update;

  select jsonb_agg(jsonb_build_object('slug', p.slug, 'left', p.stock)) into v_short
  from products p
  join (select i->>'product_slug' as slug, sum((i->>'quantity')::int) as n from jsonb_array_elements(p_items) i group by 1) w on w.slug = p.slug
  where p.stock < w.n;
  if v_short is not null then
    raise exception 'out_of_stock' using detail = v_short::text;
  end if;

  insert into orders (customer_id, pickup_date, notes) values (p_customer_id, p_pickup_date, p_notes) returning id into v_order;
  insert into order_items (order_id, product_slug, name, quantity, variant, price_label, stock_taken)
  select v_order, i->>'product_slug', i->>'name', (i->>'quantity')::int, i->>'variant', i->>'price_label',
         case when p.stock is null then 0 else (i->>'quantity')::int end
  from jsonb_array_elements(p_items) i
  left join products p on p.slug = i->>'product_slug';

  update products p set stock = p.stock - t.n
  from (select product_slug, sum(stock_taken) as n from order_items where order_id = v_order group by 1) t
  where p.slug = t.product_slug and t.n > 0;
  return v_order;
end;
$$;

-- Changes an order's status. Cancelling puts its items back in stock; un-cancelling takes them off again,
-- as far as the count allows. Returns false when the order doesn't exist.
create or replace function public.set_order_status(p_order_id uuid, p_status text)
returns boolean
language plpgsql
set search_path = public
as $$
declare
  v_old text;
  v_item record;
  v_take int;
begin
  perform 1 from products where slug in (select product_slug from order_items where order_id = p_order_id) order by slug for update;
  select status into v_old from orders where id = p_order_id for update;
  if not found then
    return false;
  end if;

  if p_status = 'cancelled' and v_old <> 'cancelled' then
    update products p set stock = p.stock + t.n
    from (select product_slug, sum(stock_taken) as n from order_items where order_id = p_order_id group by 1) t
    where p.slug = t.product_slug and t.n > 0 and p.stock is not null;
    update order_items set stock_taken = 0 where order_id = p_order_id;
  elsif p_status <> 'cancelled' and v_old = 'cancelled' then
    for v_item in select id, product_slug, quantity from order_items where order_id = p_order_id loop
      select least(stock, v_item.quantity) into v_take from products where slug = v_item.product_slug and stock is not null;
      if v_take > 0 then
        update products set stock = stock - v_take where slug = v_item.product_slug;
        update order_items set stock_taken = v_take where id = v_item.id;
      end if;
    end loop;
  end if;

  update orders set status = p_status where id = p_order_id;
  return true;
end;
$$;

-- Only the site's server may call these.
revoke execute on function public.place_order(uuid, date, text, jsonb) from public, anon, authenticated;
revoke execute on function public.set_order_status(uuid, text) from public, anon, authenticated;
grant execute on function public.place_order(uuid, date, text, jsonb) to service_role;
grant execute on function public.set_order_status(uuid, text) to service_role;
