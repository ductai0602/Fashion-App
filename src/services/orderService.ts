import { supabase } from '../lib/supabase';
import { CartItem, Order, OrderStatus } from '../types';

export type CheckoutInput = {
  customer_name: string;
  phone: string;
  email: string;
  address: string;
  note: string;
  promo_code: string | null;
  items: CartItem[];
};

const DEMO_PROMOS: Record<string, number> = { WELCOME10: 10, BASIC2: 10 };

/** Trả về % giảm giá (0 nếu mã không hợp lệ). */
export async function validatePromo(code: string, subtotal: number): Promise<number> {
  const c = code.trim().toUpperCase();
  if (!c) return 0;
  if (!supabase) return DEMO_PROMOS[c] ?? 0;
  const { data, error } = await supabase.rpc('validate_promo', { p_code: c, p_subtotal: subtotal });
  if (error) throw error;
  return (data as number) ?? 0;
}

/** Đặt hàng: server tự tính lại giá, giảm giá và phí ship. Trả về mã đơn. */
export async function placeOrder(input: CheckoutInput): Promise<string> {
  if (!supabase) return `DEMO${Date.now().toString(36).toUpperCase()}`;
  const payload = {
    customer_name: input.customer_name,
    phone: input.phone,
    email: input.email,
    address: input.address,
    note: input.note,
    promo_code: input.promo_code,
    items: input.items.map((i) => ({ product_id: i.productId, qty: i.qty, size: i.size, color: i.color })),
  };
  const { data, error } = await supabase.rpc('place_order', { p: payload });
  if (error) throw error;
  return data as string;
}

export async function lookupOrder(code: string, phone: string): Promise<Order | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc('lookup_order', { p_code: code, p_phone: phone });
  if (error) throw error;
  return (data as Order | null) ?? null;
}

type OrderRow = Omit<Order, 'items'> & { id: string; order_items: Order['items'] };

export async function listMyOrders(): Promise<Order[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(name,size,color,qty,unit_price)')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return ((data ?? []) as OrderRow[]).map(({ order_items, ...o }) => ({ ...o, items: order_items }));
}

export async function setOrderStatus(id: string, status: OrderStatus): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('orders').update({ status }).eq('id', id);
  if (error) throw error;
}
