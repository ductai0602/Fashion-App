-- =====================================================================
-- Shoe Store - Supabase schema. Run in Supabase Dashboard > SQL Editor.
-- =====================================================================
create extension if not exists pgcrypto;

-- ---------- profiles (linked to Supabase Auth) ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role text not null default 'customer' check (role in ('customer','admin')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''));
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin() returns boolean
language sql security definer stable set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- ---------- products ----------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null,
  description text not null default '',
  price integer not null check (price >= 0),
  sale_price integer check (sale_price >= 0),
  category text not null,
  gender text not null default 'all' check (gender in ('all','nam','nu')),
  status text not null default 'in_stock' check (status in ('in_stock','pre_order','sale')),
  colors jsonb not null default '[]'::jsonb,   -- [{"name":"Orange","hex":"#FF9B21"}]
  sizes text[] not null default '{}',
  images text[] not null default '{}',
  ship_date date,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------- promo codes ----------
create table if not exists public.promo_codes (
  code text primary key,
  percent integer not null check (percent between 1 and 100),
  min_order integer not null default 0,
  active boolean not null default true
);

-- ---------- orders ----------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  phone text not null,
  email text,
  address text not null,
  note text,
  subtotal integer not null,
  discount integer not null default 0,
  shipping_fee integer not null default 0,
  total integer not null,
  promo_code text,
  status text not null default 'pending'
    check (status in ('pending','confirmed','shipping','done','cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  name text not null,
  size text,
  color text,
  qty integer not null check (qty > 0),
  unit_price integer not null
);

create index if not exists orders_user_idx on public.orders(user_id);
create index if not exists order_items_order_idx on public.order_items(order_id);
create index if not exists products_category_idx on public.products(category);

-- ---------- Row Level Security ----------
alter table public.profiles    enable row level security;
alter table public.products    enable row level security;
alter table public.promo_codes enable row level security;
alter table public.orders      enable row level security;
alter table public.order_items enable row level security;

-- profiles
drop policy if exists "profiles read own/admin" on public.profiles;
create policy "profiles read own/admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());
drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles
  for update using (id = auth.uid())
  with check (id = auth.uid() and role = (select p.role from public.profiles p where p.id = auth.uid()));

-- products: everyone reads active items, admin manages
drop policy if exists "products public read" on public.products;
create policy "products public read" on public.products
  for select using (is_active or public.is_admin());
drop policy if exists "products admin write" on public.products;
create policy "products admin write" on public.products
  for all using (public.is_admin()) with check (public.is_admin());

-- promo codes: admin only (customers use validate_promo / place_order RPCs)
drop policy if exists "promo admin" on public.promo_codes;
create policy "promo admin" on public.promo_codes
  for all using (public.is_admin()) with check (public.is_admin());

-- orders: owner or admin can read; only admin updates. Inserts go through place_order().
drop policy if exists "orders read own/admin" on public.orders;
create policy "orders read own/admin" on public.orders
  for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists "orders admin update" on public.orders;
create policy "orders admin update" on public.orders
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "order_items read own/admin" on public.order_items;
create policy "order_items read own/admin" on public.order_items
  for select using (
    public.is_admin() or exists (
      select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid())
  );

-- ---------- RPC: validate promo ----------
create or replace function public.validate_promo(p_code text, p_subtotal integer)
returns integer language sql security definer stable set search_path = public as $$
  select coalesce(
    (select percent from public.promo_codes
      where code = upper(trim(p_code)) and active and min_order <= p_subtotal), 0);
$$;

-- ---------- RPC: place order (prices are recomputed on the server) ----------
create or replace function public.place_order(p jsonb) returns text
language plpgsql security definer set search_path = public as $$
declare
  item jsonb; prod record;
  v_qty int; v_price int;
  v_sub int := 0; v_disc int := 0; v_ship int := 0; v_total int;
  v_pct int; v_promo text; v_code text; v_order uuid;
begin
  if coalesce(trim(p->>'customer_name'),'') = ''
     or coalesce(trim(p->>'phone'),'') = ''
     or coalesce(trim(p->>'address'),'') = '' then
    raise exception 'Thiếu thông tin giao hàng';
  end if;
  if jsonb_array_length(coalesce(p->'items','[]'::jsonb)) = 0 then
    raise exception 'Giỏ hàng trống';
  end if;

  for item in select * from jsonb_array_elements(p->'items') loop
    select * into prod from public.products
      where id = (item->>'product_id')::uuid and is_active;
    if not found then raise exception 'Sản phẩm không tồn tại'; end if;
    v_qty := greatest(1, least(99, (item->>'qty')::int));
    v_sub := v_sub + coalesce(prod.sale_price, prod.price) * v_qty;
  end loop;

  select percent into v_pct from public.promo_codes
    where code = upper(trim(coalesce(p->>'promo_code',''))) and active and min_order <= v_sub;
  if found then
    v_promo := upper(trim(p->>'promo_code'));
    v_disc := (v_sub * v_pct) / 100;
  end if;

  v_ship  := case when v_sub - v_disc >= 900000 then 0 else 30000 end;
  v_total := v_sub - v_disc + v_ship;
  v_code  := 'AN' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8));

  insert into public.orders (code, user_id, customer_name, phone, email, address, note,
                             subtotal, discount, shipping_fee, total, promo_code)
  values (v_code, auth.uid(), trim(p->>'customer_name'), trim(p->>'phone'), p->>'email',
          trim(p->>'address'), p->>'note', v_sub, v_disc, v_ship, v_total, v_promo)
  returning id into v_order;

  for item in select * from jsonb_array_elements(p->'items') loop
    select * into prod from public.products where id = (item->>'product_id')::uuid;
    v_qty := greatest(1, least(99, (item->>'qty')::int));
    v_price := coalesce(prod.sale_price, prod.price);
    insert into public.order_items (order_id, product_id, name, size, color, qty, unit_price)
    values (v_order, prod.id, prod.name, item->>'size', item->>'color', v_qty, v_price);
  end loop;

  return v_code;
end $$;

-- ---------- RPC: guest order lookup (code + phone) ----------
create or replace function public.lookup_order(p_code text, p_phone text) returns jsonb
language sql security definer stable set search_path = public as $$
  select jsonb_build_object(
    'code', o.code, 'status', o.status, 'created_at', o.created_at,
    'customer_name', o.customer_name, 'address', o.address,
    'subtotal', o.subtotal, 'discount', o.discount,
    'shipping_fee', o.shipping_fee, 'total', o.total,
    'items', coalesce((select jsonb_agg(jsonb_build_object(
        'name', i.name, 'size', i.size, 'color', i.color, 'qty', i.qty, 'unit_price', i.unit_price))
      from public.order_items i where i.order_id = o.id), '[]'::jsonb))
  from public.orders o
  where o.code = upper(trim(p_code)) and regexp_replace(o.phone, '\D', '', 'g') = regexp_replace(p_phone, '\D', '', 'g')
  limit 1;
$$;

grant execute on function public.validate_promo(text, integer) to anon, authenticated;
grant execute on function public.place_order(jsonb)            to anon, authenticated;
grant execute on function public.lookup_order(text, text)      to anon, authenticated;

-- ---------- Storage bucket for product images ----------
insert into storage.buckets (id, name, public) values ('products', 'products', true)
on conflict (id) do nothing;

drop policy if exists "product images public read" on storage.objects;
create policy "product images public read" on storage.objects
  for select using (bucket_id = 'products');
drop policy if exists "product images admin write" on storage.objects;
create policy "product images admin write" on storage.objects
  for all using (bucket_id = 'products' and public.is_admin())
  with check (bucket_id = 'products' and public.is_admin());

-- ---------- Sample data ----------
insert into public.promo_codes (code, percent, min_order) values
  ('WELCOME10', 10, 0), ('BASIC2', 10, 500000)
on conflict (code) do nothing;

insert into public.products (code, name, description, price, sale_price, category, gender, status, colors, sizes) values
 ('FOCB003','AF Competition PAL Classic Hi-vis - Bright Marigold / Silver',
  'Phiên bản phối màu Hi-vis nổi bật. Bóng ép nhiệt (Thermo Bonded), cấu trúc 32 mảnh truyền thống, đạt tiêu chuẩn Fifa Quality.',
  990000,null,'Balls','all','pre_order','[{"name":"Marigold","hex":"#FF9B21"},{"name":"Silver","hex":"#F0F0F0"}]','{3,4,5}'),
 ('FAPB001','AF Pro Football Bib - Back Logomark - Cyber Yellow','Áo bib tập luyện thoáng khí.',
  120000,null,'Football Accessories & Equipments','all','in_stock','[{"name":"Cyber Yellow","hex":"#F6E71D"}]','{S,M,L}'),
 ('FAPB002','AF Pro Football Bib - Back Logomark - Caviar Black','Áo bib tập luyện thoáng khí.',
  120000,null,'Football Accessories & Equipments','all','in_stock','[{"name":"Caviar Black","hex":"#111111"}]','{S,M,L}'),
 ('FJER001','Vietnam Retro Football Jersey','Áo thi đấu phong cách retro.',
  550000,450000,'Football Apparel','nam','sale','[{"name":"Red","hex":"#D6232A"}]','{S,M,L,XL}'),
 ('FSHO001','Football Shorts - Red','Quần thi đấu nhẹ, co giãn.',
  290000,null,'Football Apparel','nam','in_stock','[{"name":"Red","hex":"#D6232A"}]','{S,M,L,XL}'),
 ('SHO001','Urbas Low Top - Off White','Giày sneaker lên chân êm ái, đế cao su.',
  890000,null,'Footwear | Lên chân','nam','in_stock','[{"name":"Off White","hex":"#EFE9DD"}]','{38,39,40,41,42,43}'),
 ('SHO002','Pattas Mid Top - Black','Giày sneaker cổ trung năng động.',
  1050000,790000,'Footwear | Lên chân','nu','sale','[{"name":"Black","hex":"#1A1A1A"}]','{36,37,38,39,40}'),
 ('TEE001','Basic Tee - Warm Sand','Áo thun cotton basic, form rộng.',
  320000,null,'Top | Nửa trên','all','in_stock','[{"name":"Sand","hex":"#E8DCC5"}]','{S,M,L,XL}'),
 ('SKT001','Skate Deck - Graphic','Ván trượt mặt in đồ họa.',
  1290000,null,'Skateboard','all','in_stock','[]','{}'),
 ('ACC001','Everyday Crew Socks (3 pack)','Vớ cotton cổ trung, set 3 đôi.',
  150000,null,'Accessories | Phụ kiện','all','in_stock','[]','{M,L}')
on conflict (code) do nothing;

-- After you register an account, make it admin (replace the email):
-- update public.profiles set role = 'admin'
--   where id = (select id from auth.users where email = 'you@example.com');
