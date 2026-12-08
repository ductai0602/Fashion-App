-- Thanh toán: COD / chuyển khoản QR / thẻ. Chạy trong Supabase > SQL Editor (sau schema.sql).

alter table public.orders
  add column if not exists payment_method text not null default 'cod'
    check (payment_method in ('cod','bank_qr','card')),
  add column if not exists payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid','pending','paid','failed','refunded')),
  add column if not exists paid_at timestamptz,
  add column if not exists payment_ref text;

-- place_order giờ nhận payment_method và trả về {code, total} (đổi kiểu trả về nên phải drop trước)
drop function if exists public.place_order(jsonb);

create or replace function public.place_order(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  item jsonb; prod record;
  v_qty int; v_price int;
  v_sub int := 0; v_disc int := 0; v_ship int := 0; v_total int;
  v_pct int; v_promo text; v_code text; v_order uuid;
  v_method text := coalesce(p->>'payment_method', 'cod');
begin
  if v_method not in ('cod','bank_qr','card') then
    raise exception 'Phương thức thanh toán không hợp lệ';
  end if;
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
                             subtotal, discount, shipping_fee, total, promo_code, payment_method)
  values (v_code, auth.uid(), trim(p->>'customer_name'), trim(p->>'phone'), p->>'email',
          trim(p->>'address'), p->>'note', v_sub, v_disc, v_ship, v_total, v_promo, v_method)
  returning id into v_order;

  for item in select * from jsonb_array_elements(p->'items') loop
    select * into prod from public.products where id = (item->>'product_id')::uuid;
    v_qty := greatest(1, least(99, (item->>'qty')::int));
    v_price := coalesce(prod.sale_price, prod.price);
    insert into public.order_items (order_id, product_id, name, size, color, qty, unit_price)
    values (v_order, prod.id, prod.name, item->>'size', item->>'color', v_qty, v_price);
  end loop;

  return jsonb_build_object('code', v_code, 'total', v_total);
end $$;

-- lookup_order: thêm thông tin thanh toán
create or replace function public.lookup_order(p_code text, p_phone text) returns jsonb
language sql security definer stable set search_path = public as $$
  select jsonb_build_object(
    'code', o.code, 'status', o.status, 'created_at', o.created_at,
    'customer_name', o.customer_name, 'address', o.address,
    'subtotal', o.subtotal, 'discount', o.discount,
    'shipping_fee', o.shipping_fee, 'total', o.total,
    'payment_method', o.payment_method, 'payment_status', o.payment_status,
    'items', coalesce((select jsonb_agg(jsonb_build_object(
        'name', i.name, 'size', i.size, 'color', i.color, 'qty', i.qty, 'unit_price', i.unit_price))
      from public.order_items i where i.order_id = o.id), '[]'::jsonb))
  from public.orders o
  where o.code = upper(trim(p_code)) and regexp_replace(o.phone, '\D', '', 'g') = regexp_replace(p_phone, '\D', '', 'g')
  limit 1;
$$;

-- Chỉ trả về trạng thái thanh toán (không lộ thông tin cá nhân) để app biết khi nào đã trả tiền
create or replace function public.get_payment_status(p_code text) returns text
language sql security definer stable set search_path = public as $$
  select payment_status from public.orders where code = upper(trim(p_code)) limit 1;
$$;

grant execute on function public.place_order(jsonb)            to anon, authenticated;
grant execute on function public.lookup_order(text, text)      to anon, authenticated;
grant execute on function public.get_payment_status(text)      to anon, authenticated;
