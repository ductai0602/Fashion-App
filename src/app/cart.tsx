import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import ProductImage from '../components/ProductImage';
import { Button, Container, Dashed, Empty, Page } from '../components/ui';
import { effectivePrice, money } from '../lib/format';
import { C, FREE_SHIP_FROM } from '../lib/theme';
import { useBreakpoint } from '../lib/useBreakpoint';
import { listProducts } from '../services/productService';
import { useCart } from '../store/cart';
import { useFavorites } from '../store/favorites';
import { Product } from '../types';

export default function CartScreen() {
  const router = useRouter();
  const { wide } = useBreakpoint();
  const cart = useCart();
  const fav = useFavorites();
  const [code, setCode] = useState('');
  const [promoMsg, setPromoMsg] = useState('');
  const [suggest, setSuggest] = useState<Product[]>([]);

  useEffect(() => {
    listProducts({ category: 'Football Accessories & Equipments', limit: 6 }).then(setSuggest).catch(() => {});
  }, []);

  const apply = async () => {
    try {
      const ok = await cart.applyPromo(code);
      setPromoMsg(ok ? 'Đã áp dụng mã khuyến mãi' : 'Mã không hợp lệ hoặc chưa đủ điều kiện');
    } catch {
      setPromoMsg('Không kiểm tra được mã, thử lại sau');
    }
  };

  const summary = (
    <View style={[s.summary, wide && { width: 475, marginLeft: 50 }]}>
      <Text style={s.sumTitle}>ĐƠN HÀNG</Text>
      <View style={{ borderTopWidth: 2, borderTopColor: C.black, marginTop: 12, marginBottom: 20 }} />
      <Text style={s.sumLabel}>NHẬP MÃ KHUYẾN MÃI</Text>
      <View style={{ flexDirection: 'row' }}>
        <TextInput value={code} onChangeText={setCode} autoCapitalize="characters" style={s.promoInput} />
        <Pressable onPress={apply} style={s.promoBtn}><Text style={s.promoBtnText}>ÁP DỤNG</Text></Pressable>
      </View>
      {promoMsg ? <Text style={{ marginTop: 8, color: cart.promo ? C.green : C.red }}>{promoMsg}</Text> : null}
      <Dashed style={{ marginVertical: 24 }} />
      <Row label="Đơn hàng" value={money(cart.subtotal)} />
      <Row label={cart.promo ? `Giảm (${cart.promo.code} -${cart.promo.percent}%)` : 'Giảm'} value={`${cart.discount ? '-' : ''}${money(cart.discount)}`} />
      <Row label="Phí vận chuyển" value={cart.shipping ? money(cart.shipping) : 'Miễn phí'} />
      {cart.subtotal > 0 && cart.subtotal - cart.discount < FREE_SHIP_FROM ? (
        <Text style={{ color: C.orange, marginTop: 6 }}>Mua thêm {money(FREE_SHIP_FROM - (cart.subtotal - cart.discount))} để được free shipping</Text>
      ) : null}
      <Dashed style={{ marginVertical: 24 }} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <Text style={s.sumTitleSmall}>TẠM TÍNH</Text>
        <Text style={s.total}>{money(cart.total)}</Text>
      </View>
      <Button label="Tiếp tục thanh toán" variant="orange" disabled={cart.items.length === 0} style={{ marginTop: 28 }} onPress={() => router.push('/checkout')} />
    </View>
  );

  return (
    <Page>
      <Container style={{ marginTop: 32, flexDirection: wide ? 'row' : 'column' }}>
        <View style={{ flex: 1 }}>
          {suggest.length > 0 ? (
            <>
              <Text style={s.h}>BẠN CÓ CẦN THÊM?</Text>
              <View style={s.hr} />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 24, paddingVertical: 20 }}>
                {suggest.map((p) => (
                  <View key={p.id} style={{ flexDirection: 'row', width: 300 }}>
                    <ProductImage uri={p.images[0]} label={p.name} style={{ width: 110, height: 110 }} square={false} />
                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Text style={{ fontWeight: '700', fontSize: 13 }} numberOfLines={3}>{p.name}</Text>
                      <Text style={{ color: C.orange, fontWeight: '700', marginVertical: 6 }}>{money(effectivePrice(p))}</Text>
                      <Button small variant="orange" label="Thêm" style={{ alignSelf: 'flex-start' }}
                        onPress={() => cart.add({ productId: p.id, name: p.name, image: p.images[0] ?? '', price: effectivePrice(p), size: p.sizes[0] ?? '', color: p.colors[0]?.name ?? '', qty: 1, status: p.status })} />
                    </View>
                  </View>
                ))}
              </ScrollView>
            </>
          ) : null}

          <View style={s.cartBar}><Text style={s.cartBarText}>GIỎ HÀNG</Text></View>
          {cart.items.length === 0 ? <Empty text="Giỏ hàng của bạn đang trống." /> : null}
          {cart.items.map((i) => (
            <View key={i.key} style={s.line}>
              <ProductImage uri={i.image} label={i.name} style={{ width: wide ? 225 : 110, height: wide ? 225 : 110 }} square={false} />
              <View style={{ flex: 1, marginLeft: 20 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
                  <Text style={[s.lineName, { fontSize: wide ? 26 : 16 }]}>{i.name}</Text>
                  <Text style={s.linePrice}>{money(i.price * i.qty)}</Text>
                </View>
                <Text style={{ color: C.muted, fontSize: 16, marginTop: 6 }}>Giá: {money(i.price)}</Text>
                <Text style={{ marginTop: 4 }}>Size: {i.size || '-'}  ·  Màu: {i.color || '-'}</Text>
                {i.status === 'pre_order' ? <Text style={{ color: C.orange, textAlign: 'right' }}>Pre-order</Text> : null}
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 14 }}>
                  <View style={s.stepper}>
                    <Pressable onPress={() => cart.setQty(i.key, i.qty - 1)} style={s.stepBtn}><Ionicons name="remove" size={18} /></Pressable>
                    <Text style={s.stepVal}>{i.qty}</Text>
                    <Pressable onPress={() => cart.setQty(i.key, i.qty + 1)} style={s.stepBtn}><Ionicons name="add" size={18} /></Pressable>
                  </View>
                  <Pressable onPress={() => fav.toggle(i.productId)} style={s.iconBtn}>
                    <Ionicons name={fav.has(i.productId) ? 'heart' : 'heart-outline'} size={20} color={C.orange} />
                  </Pressable>
                  <Pressable onPress={() => cart.remove(i.key)} style={s.iconBtn}><Ionicons name="trash-outline" size={20} /></Pressable>
                </View>
              </View>
            </View>
          ))}
        </View>
        {summary}
      </Container>
    </Page>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
      <Text style={s.rowLabel}>{label}</Text>
      <Text style={s.rowValue}>{value}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  h: { fontSize: 20, fontWeight: '800' },
  hr: { borderTopWidth: 2, borderTopColor: C.black, marginTop: 14 },
  cartBar: { backgroundColor: '#eee', paddingHorizontal: 24, paddingVertical: 14, marginTop: 12 },
  cartBarText: { fontSize: 26, fontWeight: '800' },
  line: { flexDirection: 'row', paddingVertical: 22, borderBottomWidth: 1, borderBottomColor: '#e5e5e5' },
  lineName: { fontWeight: '800', flex: 1 },
  linePrice: { color: C.orange, fontWeight: '800', fontSize: 24 },
  stepper: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#999' },
  stepBtn: { padding: 10 },
  stepVal: { minWidth: 36, textAlign: 'center', fontWeight: '700' },
  iconBtn: { borderWidth: 1, borderColor: '#999', padding: 10 },
  summary: { backgroundColor: C.panel, padding: 24, alignSelf: 'flex-start', width: '100%', marginTop: 24 },
  sumTitle: { fontSize: 28, fontWeight: '800' },
  sumTitleSmall: { fontSize: 20, fontWeight: '800' },
  sumLabel: { fontSize: 18, fontWeight: '800', marginBottom: 10 },
  promoInput: { flex: 1, backgroundColor: C.white, borderWidth: 1, borderColor: '#ddd', paddingHorizontal: 12, height: 50 },
  promoBtn: { backgroundColor: C.orange, paddingHorizontal: 18, justifyContent: 'center' },
  promoBtnText: { color: C.white, fontWeight: '800', fontSize: 17 },
  rowLabel: { fontSize: 18, fontWeight: '700', color: '#666' },
  rowValue: { fontSize: 18, color: '#666' },
  total: { fontSize: 28, fontWeight: '800' },
});
