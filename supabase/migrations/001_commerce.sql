create extension if not exists pgcrypto;

create sequence if not exists public.rwers_order_number_seq start 1001;

create table if not exists public.products (
  id text primary key,
  slug text not null unique,
  name text not null,
  description text not null default '',
  category text not null default 'watch',
  price numeric(12,2) not null check (price >= 0),
  currency text not null default 'EUR',
  image_url text not null default '',
  gallery jsonb not null default '[]'::jsonb,
  features jsonb not null default '[]'::jsonb,
  stock integer check (stock is null or stock >= 0),
  is_active boolean not null default true,
  seo_title text not null default '',
  seo_description text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null unique,
  order_number text not null unique default ('RW-' || to_char(nextval('public.rwers_order_number_seq'), 'FM000000')),
  customer_name text not null,
  email text not null,
  address jsonb not null,
  items jsonb not null,
  subtotal numeric(12,2) not null check (subtotal >= 0),
  discount numeric(12,2) not null default 0 check (discount >= 0),
  shipping numeric(12,2) not null default 0 check (shipping >= 0),
  total numeric(12,2) not null check (total >= 0),
  payment_method text not null default 'cod' check (payment_method in ('cod')),
  status text not null default 'pending' check (status in ('pending','confirmed','processing','shipped','delivered','cancelled')),
  tracking_token_hash text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_created_idx on public.orders (created_at desc);
create index if not exists orders_email_idx on public.orders (email);
create index if not exists orders_tracking_hash_idx on public.orders (tracking_token_hash);

create table if not exists public.order_status_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  status text not null check (status in ('pending','confirmed','processing','shipped','delivered','cancelled')),
  note text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists order_status_events_order_idx on public.order_status_events (order_id, created_at);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products(id),
  order_id uuid references public.orders(id),
  customer_name text not null,
  rating smallint not null check (rating between 1 and 5),
  body text not null check (char_length(body) between 10 and 4000),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  id text primary key default 'main' check (id = 'main'),
  seo_title text not null default 'RWERS | Luxury Watches',
  seo_description text not null default '',
  canonical_url text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_status_events enable row level security;
alter table public.reviews enable row level security;
alter table public.site_settings enable row level security;

create or replace function public.create_store_order(
  p_customer_name text,
  p_email text,
  p_address jsonb,
  p_items jsonb,
  p_shipping_method text,
  p_promo_code text,
  p_tracking_token_hash text,
  p_request_id uuid
)
returns table (
  id uuid,
  order_number text,
  status text,
  subtotal numeric,
  discount numeric,
  shipping numeric,
  total numeric,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
declare
  line jsonb;
  product_row public.products%rowtype;
  qty integer;
  calculated_subtotal numeric(12,2) := 0;
  calculated_discount numeric(12,2) := 0;
  calculated_shipping numeric(12,2) := 0;
  calculated_items jsonb := '[]'::jsonb;
  new_order public.orders%rowtype;
begin
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Cart is empty';
  end if;
  if p_shipping_method not in ('standard', 'express', 'courier') then
    raise exception 'Invalid shipping method';
  end if;
  if p_promo_code not in ('', 'WELCOME10') then
    raise exception 'Invalid promotion code';
  end if;

  for line in select value from jsonb_array_elements(p_items)
  loop
    qty := (line->>'quantity')::integer;
    if qty < 1 or qty > 99 then raise exception 'Invalid item quantity'; end if;
    select * into product_row
    from public.products p
    where p.id = line->>'product_id' and p.is_active = true
    for update;
    if not found then raise exception 'Product unavailable'; end if;
    if product_row.stock is not null and product_row.stock < qty then
      raise exception 'Insufficient stock for %', product_row.name;
    end if;
    calculated_subtotal := calculated_subtotal + product_row.price * qty;
    calculated_items := calculated_items || jsonb_build_array(jsonb_build_object(
      'product_id', product_row.id,
      'name', product_row.name,
      'slug', product_row.slug,
      'image_url', product_row.image_url,
      'unit_price', product_row.price,
      'quantity', qty,
      'line_total', product_row.price * qty
    ));
    if product_row.stock is not null then
      update public.products set stock = stock - qty, updated_at = now() where id = product_row.id;
    end if;
  end loop;

  if p_promo_code = 'WELCOME10' then calculated_discount := round(calculated_subtotal * 0.10, 2); end if;
  calculated_shipping := case p_shipping_method when 'express' then 18 when 'courier' then 45 else 0 end;

  insert into public.orders (
    request_id, customer_name, email, address, items, subtotal, discount, shipping, total,
    payment_method, status, tracking_token_hash
  ) values (
    p_request_id, trim(p_customer_name), lower(trim(p_email)), p_address, calculated_items,
    calculated_subtotal, calculated_discount, calculated_shipping,
    calculated_subtotal - calculated_discount + calculated_shipping,
    'cod', 'pending', p_tracking_token_hash
  ) returning * into new_order;

  insert into public.order_status_events (order_id, status, note)
  values (new_order.id, 'pending', 'Order received');

  return query select new_order.id, new_order.order_number, new_order.status,
    new_order.subtotal, new_order.discount, new_order.shipping, new_order.total, new_order.created_at;
end;
$$;

create or replace function public.update_order_status(p_order_number text, p_status text, p_note text default '')
returns table (id uuid, order_number text, status text, updated_at timestamptz)
language plpgsql
security definer
set search_path = public
as $$
declare
  updated_order public.orders%rowtype;
begin
  if p_status not in ('pending','confirmed','processing','shipped','delivered','cancelled') then
    raise exception 'Invalid order status';
  end if;
  update public.orders set status = p_status, updated_at = now()
  where order_number = upper(trim(p_order_number))
  returning * into updated_order;
  if not found then return; end if;
  insert into public.order_status_events (order_id, status, note)
  values (updated_order.id, p_status, left(coalesce(p_note, ''), 500));
  return query select updated_order.id, updated_order.order_number, updated_order.status, updated_order.updated_at;
end;
$$;

grant execute on function public.create_store_order(text,text,jsonb,jsonb,text,text,text,uuid) to service_role;
grant execute on function public.update_order_status(text,text,text) to service_role;
