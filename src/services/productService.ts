import { decode } from 'base64-arraybuffer';
import { SEED_PRODUCTS } from '../data/seed';
import { supabase } from '../lib/supabase';
import { Product, ProductInput } from '../types';

export type ProductFilter = {
  gender?: string;
  category?: string;
  status?: string;
  q?: string;
  limit?: number;
  offset?: number; // bỏ qua bấy nhiêu sản phẩm đầu (dùng để phân trang)
};

let local: Product[] = [...SEED_PRODUCTS];

function matchLocal(p: Product, f: ProductFilter) {
  if (!p.is_active) return false;
  if (f.gender && f.gender !== 'all' && p.gender !== 'all' && p.gender !== f.gender) return false;
  if (f.category && p.category !== f.category) return false;
  if (f.status === 'sale' && !(p.status === 'sale' || p.sale_price != null)) return false;
  if (f.status && f.status !== 'sale' && p.status !== f.status) return false;
  if (f.q && !p.name.toLowerCase().includes(f.q.toLowerCase())) return false;
  return true;
}

export async function listProducts(f: ProductFilter = {}): Promise<Product[]> {
  if (!supabase) {
    const out = local.filter((p) => matchLocal(p, f));
    const from = f.offset ?? 0;
    return f.limit ? out.slice(from, from + f.limit) : out.slice(from);
  }
  let q = supabase.from('products').select('*').eq('is_active', true).order('created_at', { ascending: false }).order('id');
  if (f.gender && f.gender !== 'all') q = q.in('gender', [f.gender, 'all']);
  if (f.category) q = q.eq('category', f.category);
  if (f.status === 'sale') q = q.or('status.eq.sale,sale_price.not.is.null');
  else if (f.status) q = q.eq('status', f.status);
  if (f.q) q = q.ilike('name', `%${f.q.replace(/[%,]/g, ' ')}%`);
  if (f.limit) {
    const from = f.offset ?? 0;
    q = q.range(from, from + f.limit - 1);
  }
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as Product[];
}

export async function getProduct(id: string): Promise<Product | null> {
  if (!supabase) return local.find((p) => p.id === id) ?? null;
  const { data, error } = await supabase.from('products').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  return (data as Product | null) ?? null;
}

// ---------- Admin CRUD ----------
export async function listAllProducts(): Promise<Product[]> {
  if (!supabase) return local;
  const { data, error } = await supabase.from('products').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Product[];
}

export async function createProduct(input: ProductInput): Promise<void> {
  if (!supabase) {
    local = [{ ...input, id: `local-${Date.now()}` }, ...local];
    return;
  }
  const { error } = await supabase.from('products').insert(input);
  if (error) throw error;
}

export async function updateProduct(id: string, input: ProductInput): Promise<void> {
  if (!supabase) {
    local = local.map((p) => (p.id === id ? { ...p, ...input } : p));
    return;
  }
  const { error } = await supabase.from('products').update(input).eq('id', id);
  if (error) throw error;
}

export async function deleteProduct(id: string): Promise<void> {
  if (!supabase) {
    local = local.filter((p) => p.id !== id);
    return;
  }
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) throw error;
}

/** Upload ảnh (base64) lên Supabase Storage, trả về URL công khai. */
export async function uploadProductImage(base64: string, mime = 'image/jpeg'): Promise<string> {
  if (!supabase) return `data:${mime};base64,${base64}`; // demo: giữ ảnh trong bộ nhớ
  const ext = mime.split('/')[1] ?? 'jpg';
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from('products').upload(path, decode(base64), { contentType: mime });
  if (error) throw error;
  return supabase.storage.from('products').getPublicUrl(path).data.publicUrl;
}
