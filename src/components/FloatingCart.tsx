import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { money } from '../lib/format';
import { C } from '../lib/theme';
import { useCart } from '../store/cart';
import { useFavorites } from '../store/favorites';
import ProductImage from './ProductImage';
import { Button } from './ui';

/** Nút giỏ hàng màu cam bên phải + mini cart (giống Ananas). */
export default function FloatingCart() {
  const router = useRouter();
  const { items, count, subtotal, lastAdded } = useCart();
  const fav = useFavorites();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!lastAdded) return;
    setOpen(true);
    const t = setTimeout(() => setOpen(false), 4500);
    return () => clearTimeout(t);
  }, [lastAdded]);

  const last = items[items.length - 1];

  return (
    <View pointerEvents="box-none" style={s.wrap}>
      {open ? (
        <View style={s.panel}>
          <Text style={s.title}>GIỎ HÀNG ({count})</Text>
          {last ? (
            <View style={s.line}>
              <ProductImage uri={last.image} label={last.name} style={{ width: 64, height: 64 }} square={false} />
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={s.name} numberOfLines={2}>{last.name}</Text>
                <Text style={s.meta}>{money(last.price)}</Text>
                <Text style={s.meta}>Size: {last.size || '-'}   SL: {last.qty}</Text>
              </View>
            </View>
          ) : (
            <Text style={s.meta}>Giỏ hàng trống</Text>
          )}
          <View style={s.totalRow}>
            <Text style={s.totalLabel}>Tổng cộng:</Text>
            <Text style={s.totalVal}>{money(subtotal)}</Text>
          </View>
          <Button small variant="orange" label="Thanh toán" onPress={() => { setOpen(false); router.push('/cart'); }} />
          {last ? (
            <Button small variant="dark" label="Thêm vào yêu thích" style={{ marginTop: 8 }} onPress={() => fav.toggle(last.productId)} />
          ) : null}
        </View>
      ) : null}
      <Pressable style={s.tab} onPress={() => setOpen((o) => !o)} accessibilityLabel="Giỏ hàng">
        <Text style={s.count}>{count}</Text>
        <Ionicons name="basket" size={26} color={C.white} />
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { position: 'absolute', right: 0, top: 16, alignItems: 'flex-end', zIndex: 40, elevation: 40 },
  tab: { backgroundColor: C.orange, width: 50, paddingVertical: 10, alignItems: 'center', gap: 4 },
  count: { color: C.white, fontWeight: '800', fontSize: 16 },
  panel: { position: 'absolute', right: 50, top: 0, width: 290, backgroundColor: C.panel, padding: 14, borderWidth: 1, borderColor: '#e2e2e2' },
  title: { fontWeight: '800', fontSize: 15, borderBottomWidth: 2, borderBottomColor: C.black, paddingBottom: 8, marginBottom: 10 },
  line: { flexDirection: 'row', marginBottom: 10 },
  name: { fontWeight: '700', fontSize: 12 },
  meta: { fontSize: 12, color: '#333', marginTop: 2 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 10 },
  totalLabel: { fontWeight: '700', fontSize: 13 },
  totalVal: { fontWeight: '800', fontSize: 13, color: C.orange },
});
