-- Bảng cửa hàng cho trang "Hệ thống cửa hàng" + bản đồ. Chạy trong Supabase > SQL Editor.
create table if not exists public.stores (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  address text not null,
  phone text,
  hours text default '9:00 am - 10:00 pm',
  store_type text not null default 'Standard',
  province text not null,
  district text not null,
  lat double precision not null check (lat between -90 and 90),
  lng double precision not null check (lng between -180 and 180),
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.stores enable row level security;

drop policy if exists "stores public read" on public.stores;
create policy "stores public read" on public.stores
  for select using (is_active or public.is_admin());
drop policy if exists "stores admin write" on public.stores;
create policy "stores admin write" on public.stores
  for all using (public.is_admin()) with check (public.is_admin());

grant select on public.stores to anon, authenticated;
grant insert, update, delete on public.stores to authenticated;

-- Dữ liệu mẫu (địa chỉ giả) — thay bằng cửa hàng thật
insert into public.stores (name, address, phone, store_type, province, district, lat, lng) values
 ('Cửa hàng Cẩm Lệ',    '123 Đường Ví dụ, Quận Cẩm Lệ, Đà Nẵng',          '0236.000.0001','Standard','Đà Nẵng','Quận Cẩm Lệ',16.0166,108.2035),
 ('Cửa hàng Hải Châu',  '45 Đường Ví dụ, Quận Hải Châu, Đà Nẵng',          '0236.000.0002','Flagship','Đà Nẵng','Quận Hải Châu',16.0678,108.2208),
 ('Cửa hàng Quận 1',    '456 Đường Ví dụ, Quận 1, TP. Hồ Chí Minh',        '028.0000.0003','Flagship','TP. Hồ Chí Minh','Quận 1',10.7769,106.7009),
 ('Cửa hàng Bình Thạnh','78 Đường Ví dụ, Quận Bình Thạnh, TP. Hồ Chí Minh','028.0000.0004','Standard','TP. Hồ Chí Minh','Quận Bình Thạnh',10.8105,106.7091),
 ('Cửa hàng Hoàn Kiếm', '12 Đường Ví dụ, Quận Hoàn Kiếm, Hà Nội',         '024.0000.0005','Standard','Hà Nội','Quận Hoàn Kiếm',21.0285,105.8542);
