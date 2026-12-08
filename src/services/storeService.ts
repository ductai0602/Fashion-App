import { SEED_STORES } from '../data/stores';
import { supabase } from '../lib/supabase';
import { Store } from '../types';

export async function listStores(): Promise<Store[]> {
  if (!supabase) return SEED_STORES;
  const { data, error } = await supabase
    .from('stores')
    .select('id,name,address,phone,hours,store_type,province,district,lat,lng')
    .eq('is_active', true)
    .order('sort_order')
    .order('name');
  if (error) throw error;
  return (data ?? []) as Store[];
}
