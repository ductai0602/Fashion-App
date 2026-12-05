import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button, Container, Empty, Field, Loading, Page, SectionTitle } from '../../components/ui';
import { confirmDelete, notify } from '../../lib/confirm';
import { money } from '../../lib/format';
import { isSupabaseConfigured } from '../../lib/supabase';
import { C, CATEGORIES, ORDER_STATUS_LABEL } from '../../lib/theme';
import { listMyOrders, setOrderStatus } from '../../services/orderService';
import { createProduct, deleteProduct, listAllProducts, updateProduct, uploadProductImage } from '../../services/productService';
import { useAuth } from '../../store/auth';
import { Gender, Order, OrderStatus, Product, ProductInput, Status } from '../../types';

const EMPTY: ProductInput = {
  code: '', name: '', description: '', price: 0, sale_price: null, category: CATEGORIES[1], gender: 'all',
  status: 'in_stock', colors: [], sizes: [], images: [], ship_date: null, is_active: true,
};
const NEXT: Record<OrderStatus, OrderStatus> = { pending: 'confirmed', confirmed: 'shipping', shipping: 'done', done: 'done', cancelled: 'cancelled' };

export default function Admin() {
  const { isAdmin, loading: authLoading } = useAuth();
  const [tab, setTab] = useState<'products' | 'orders'>('products');
  const [products, setProducts] = useState<Product[] | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [editing, setEditing] = useState<Product | null>(null);
  const [creating, setCreating] = useState(false);

  const load = useCallback(() => {
    listAllProducts().then(setProducts).catch((e: Error) => { notify(e.message); setProducts([]); });
    listMyOrders().then(setOrders).catch(() => {});
  }, []);

  const allowed = isAdmin || !isSupabaseConfigured; // demo mode: mở để thử CRUD
  useEffect(() => { if (allowed) load(); }, [allowed, load]);

  if (authLoading) return <Page><Loading /></Page>;
  if (!allowed) return <Page><Empty text="Bạn cần đăng nhập bằng tài khoản quản trị (profiles.role = 'admin')." /></Page>;

  const remove = async (p: Product) => {
    if (await confirmDelete(`Xóa sản phẩm "${p.name}"?`)) {
      try { await deleteProduct(p.id); load(); } catch (e) { notify((e as Error).message); }
    }
  };

  return (
    <Page>
      <Container style={{ marginTop: 32 }}>
        <SectionTitle>Quản trị</SectionTitle>
        <View style={{ flexDirection: 'row', gap: 12, marginBottom: 20 }}>
          <Button small variant={tab === 'products' ? 'black' : 'outline'} label="Sản phẩm" onPress={() => setTab('products')} />
          <Button small variant={tab === 'orders' ? 'black' : 'outline'} label="Đơn hàng" onPress={() => setTab('orders')} />
        </View>

        {tab === 'products' ? (
          creating || editing ? (
            <ProductForm
              initial={editing ?? undefined}
              onDone={() => { setCreating(false); setEditing(null); load(); }}
            />
          ) : (
            <>
              <Button label="+ Thêm sản phẩm" variant="orange" onPress={() => setCreating(true)} style={{ marginBottom: 16 }} />
              {products === null ? <Loading /> : products.length === 0 ? <Empty text="Chưa có sản phẩm." /> : products.map((p) => (
                <View key={p.id} style={s.row}>
                  {p.images[0] ? <Image source={{ uri: p.images[0] }} style={s.thumb} contentFit="cover" /> : <View style={[s.thumb, { backgroundColor: C.tile }]} />}
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: '800' }}>{p.name}</Text>
                    <Text style={{ color: C.muted }}>{p.code} · {p.category} · {money(p.sale_price ?? p.price)}{p.is_active ? '' : ' · (ẩn)'}</Text>
                  </View>
                  <Pressable onPress={() => setEditing(p)} style={[s.mini, { backgroundColor: '#2563eb' }]}><Text style={s.miniText}>Sửa</Text></Pressable>
                  <Pressable onPress={() => remove(p)} style={[s.mini, { backgroundColor: C.red }]}><Text style={s.miniText}>Xóa</Text></Pressable>
                </View>
              ))}
            </>
          )
        ) : orders.length === 0 ? (
          <Empty text="Chưa có đơn hàng." />
        ) : (
          orders.map((o) => (
            <View key={o.code} style={s.row}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '800' }}>{o.code} — {money(o.total)}</Text>
                <Text style={{ color: C.muted }}>{o.customer_name} · {o.phone} · {o.address}</Text>
                <Text style={{ color: C.orange, fontWeight: '700' }}>{ORDER_STATUS_LABEL[o.status]}</Text>
              </View>
              {o.status !== 'done' && o.status !== 'cancelled' ? (
                <>
                  <Pressable onPress={async () => { await setOrderStatus(o.id as string, NEXT[o.status]); load(); }} style={[s.mini, { backgroundColor: C.green }]}>
                    <Text style={s.miniText}>→ {ORDER_STATUS_LABEL[NEXT[o.status]]}</Text>
                  </Pressable>
                  <Pressable onPress={async () => { await setOrderStatus(o.id as string, 'cancelled'); load(); }} style={[s.mini, { backgroundColor: C.red }]}>
                    <Text style={s.miniText}>Huỷ</Text>
                  </Pressable>
                </>
              ) : null}
            </View>
          ))
        )}
      </Container>
    </Page>
  );
}

function ProductForm({ initial, onDone }: { initial?: Product; onDone: () => void }) {
  const [f, setF] = useState<ProductInput>(initial ? { ...EMPTY, ...initial } : EMPTY);
  const [priceTxt, setPriceTxt] = useState(String(initial?.price ?? ''));
  const [saleTxt, setSaleTxt] = useState(initial?.sale_price != null ? String(initial.sale_price) : '');
  const [sizesTxt, setSizesTxt] = useState(initial?.sizes.join(', ') ?? '');
  const [colorsTxt, setColorsTxt] = useState(initial?.colors.map((c) => `${c.name}:${c.hex}`).join(', ') ?? '');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const pick = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6, base64: true });
    if (r.canceled) return;
    const a = r.assets[0];
    try {
      const url = await uploadProductImage(a.base64 ?? '', a.mimeType ?? 'image/jpeg');
      setF((x) => ({ ...x, images: [...x.images, url] }));
    } catch (e) {
      setErr((e as Error).message);
    }
  };

  const save = async () => {
    const price = parseInt(priceTxt, 10);
    if (!f.code.trim() || !f.name.trim() || !Number.isFinite(price) || price < 0) {
      setErr('Nhập mã, tên và giá hợp lệ');
      return;
    }
    const sale = saleTxt.trim() ? parseInt(saleTxt, 10) : null;
    const input: ProductInput = {
      ...f,
      code: f.code.trim(), name: f.name.trim(), price, sale_price: Number.isFinite(sale as number) ? sale : null,
      sizes: sizesTxt.split(',').map((x) => x.trim()).filter(Boolean),
      colors: colorsTxt.split(',').map((x) => x.trim()).filter(Boolean).map((x) => {
        const [name, hex] = x.split(':');
        return { name: name.trim(), hex: (hex ?? '#cccccc').trim() };
      }),
    };
    setBusy(true);
    try {
      if (initial) await updateProduct(initial.id, input);
      else await createProduct(input);
      onDone();
    } catch (e) {
      setErr((e as Error).message);
    }
    setBusy(false);
  };

  const chips = <T extends string>(label: string, opts: readonly T[], val: T, on: (v: T) => void) => (
    <View style={{ marginBottom: 12 }}>
      <Text style={s.lbl}>{label}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {opts.map((o) => (
          <Pressable key={o} onPress={() => on(o)} style={[s.chip, val === o && { backgroundColor: C.black }]}>
            <Text style={{ color: val === o ? C.white : C.black, fontSize: 13 }}>{o}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );

  return (
    <View style={{ maxWidth: 720 }}>
      <Text style={{ fontSize: 20, fontWeight: '800', marginBottom: 12 }}>{initial ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</Text>
      <Field label="Mã sản phẩm" value={f.code} onChangeText={(v) => setF({ ...f, code: v })} autoCapitalize="characters" />
      <Field label="Tên" value={f.name} onChangeText={(v) => setF({ ...f, name: v })} />
      <Field label="Mô tả" value={f.description} onChangeText={(v) => setF({ ...f, description: v })} multiline />
      <Field label="Giá (VND)" value={priceTxt} onChangeText={setPriceTxt} keyboardType="numeric" />
      <Field label="Giá sale (để trống nếu không giảm)" value={saleTxt} onChangeText={setSaleTxt} keyboardType="numeric" />
      {chips('Danh mục', CATEGORIES, f.category, (v) => setF({ ...f, category: v }))}
      {chips<Gender>('Giới tính', ['all', 'nam', 'nu'], f.gender, (v) => setF({ ...f, gender: v }))}
      {chips<Status>('Trạng thái', ['in_stock', 'pre_order', 'sale'], f.status, (v) => setF({ ...f, status: v }))}
      <Field label="Size (cách nhau dấu phẩy)" value={sizesTxt} onChangeText={setSizesTxt} />
      <Field label="Màu (tên:#hex, cách nhau dấu phẩy)" value={colorsTxt} onChangeText={setColorsTxt} autoCapitalize="none" />
      <Field label="Ngày giao (YYYY-MM-DD, tuỳ chọn)" value={f.ship_date ?? ''} onChangeText={(v) => setF({ ...f, ship_date: v || null })} />
      {chips<'Hiện' | 'Ẩn'>('Hiển thị', ['Hiện', 'Ẩn'], f.is_active ? 'Hiện' : 'Ẩn', (v) => setF({ ...f, is_active: v === 'Hiện' }))}

      <Text style={s.lbl}>Hình ảnh</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
        {f.images.map((u, i) => (
          <Pressable key={i} onPress={() => setF({ ...f, images: f.images.filter((_, k) => k !== i) })}>
            <Image source={{ uri: u }} style={s.thumb} contentFit="cover" />
            <Text style={{ fontSize: 11, textAlign: 'center', color: C.red }}>Xoá</Text>
          </Pressable>
        ))}
      </View>
      <Button small variant="dark" label="Chọn hình ảnh" onPress={pick} style={{ alignSelf: 'flex-start' }} />

      {err ? <Text style={{ color: C.red, marginTop: 10 }}>{err}</Text> : null}
      <View style={{ flexDirection: 'row', gap: 12, marginTop: 20 }}>
        <Button label={initial ? 'Cập nhật' : 'Thêm'} variant="orange" loading={busy} onPress={save} style={{ flex: 1 }} />
        <Button label="Hủy" variant="outline" onPress={onDone} style={{ flex: 1 }} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#e5e5e5' },
  thumb: { width: 56, height: 56 },
  mini: { paddingVertical: 8, paddingHorizontal: 12 },
  miniText: { color: C.white, fontWeight: '700', fontSize: 13 },
  lbl: { fontSize: 13, fontWeight: '800', textTransform: 'uppercase', marginBottom: 6 },
  chip: { borderWidth: 1, borderColor: '#999', paddingVertical: 6, paddingHorizontal: 10 },
});
