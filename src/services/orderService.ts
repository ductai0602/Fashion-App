import { supabase } from '../lib/supabase';
import { CartItem, Order, OrderStatus, PaymentMethod, PaymentStatus } from '../types';

export type CheckoutInput = {
  customer_name: string;
  phone: string;
  email: string;
  address: string;
  note: string;
  promo_code: string | null;
  payment_method: PaymentMethod;
  items: CartItem[];
  total: number; // chỉ dùng cho chế độ demo; khi có Supabase thì máy chủ tự tính lại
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

/** Đặt hàng: server tự tính lại giá, giảm giá, phí ship. Trả về mã đơn và tổng tiền thật. */
export async function placeOrder(input: CheckoutInput): Promise<{ code: string; total: number }> {
  if (!supabase) return { code: `DEMO${Date.now().toString(36).toUpperCase()}`, total: input.total };
  const payload = {
    customer_name: input.customer_name,
    phone: input.phone,
    email: input.email,
    address: input.address,
    note: input.note,
    promo_code: input.promo_code,
    payment_method: input.payment_method,
    items: input.items.map((i) => ({ product_id: i.productId, qty: i.qty, size: i.size, color: i.color })),
  };
  const { data, error } = await supabase.rpc('place_order', { p: payload });
  if (error) throw error;
  return data as { code: string; total: number };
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

// ---------- Thanh toán ----------

/** Trạng thái thanh toán hiện tại của đơn (đọc từ cơ sở dữ liệu). */
export async function getPaymentStatus(code: string): Promise<PaymentStatus | null> {
  if (!supabase) return 'unpaid';
  const { data, error } = await supabase.rpc('get_payment_status', { p_code: code });
  if (error) throw error;
  return (data as PaymentStatus | null) ?? null;
}

/** Nhờ Edge Function tạo link thanh toán thẻ trên cổng VNPay. */
export async function startCardPayment(code: string): Promise<string> {
  if (!supabase) throw new Error('Cần cấu hình Supabase để thanh toán bằng thẻ');
  const { data, error } = await supabase.functions.invoke('vnpay-create', { body: { code } });
  if (error) throw new Error(error.message || 'Không tạo được link thanh toán');
  const res = data as { url?: string; error?: string };
  if (!res?.url) throw new Error(res?.error || 'Không tạo được link thanh toán');
  return res.url;
}

/** Admin: xác nhận đã nhận tiền (COD khi giao xong, hoặc chuyển khoản QR). */
export async function setPaymentStatus(id: string, status: PaymentStatus): Promise<void> {
  if (!supabase) return;
  const patch = status === 'paid' ? { payment_status: status, paid_at: new Date().toISOString() } : { payment_status: status };
  const { error } = await supabase.from('orders').update(patch).eq('id', id);
  if (error) throw error;
}
