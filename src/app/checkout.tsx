import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import OrderPlaced from '../components/OrderPlaced';
import { Button, Container, Dashed, Empty, Field, Page } from '../components/ui';
import { money } from '../lib/format';
import { PAYMENT_METHODS, PAYMENT_METHOD_LABEL } from '../lib/payment';
import { C } from '../lib/theme';
import { useBreakpoint } from '../lib/useBreakpoint';
import { placeOrder } from '../services/orderService';
import { useAuth } from '../store/auth';
import { useCart } from '../store/cart';
import { PaymentMethod } from '../types';

export default function Checkout() {
  const { wide } = useBreakpoint();
  const cart = useCart();
  const { session, name } = useAuth();
  const [form, setForm] = useState({ customer_name: name, phone: '', email: session?.user.email ?? '', address: '', note: '' });
  const [method, setMethod] = useState<PaymentMethod>('cod');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ code: string; total: number; method: PaymentMethod } | null>(null);

  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));
  const methods = PAYMENT_METHODS.filter((m) => m.enabled);

  const submit = async () => {
    if (!form.customer_name.trim() || !form.phone.trim() || !form.address.trim()) {
      setErr('Vui lòng nhập họ tên, số điện thoại và địa chỉ');
      return;
    }
    if (!/^[0-9+\s().-]{8,15}$/.test(form.phone.trim())) {
      setErr('Số điện thoại không hợp lệ');
      return;
    }
    setErr('');
    setBusy(true);
    try {
      const res = await placeOrder({ ...form, payment_method: method, promo_code: cart.promo?.code ?? null, items: cart.items, total: cart.total });
      cart.clear();
      setDone({ code: res.code, total: res.total, method });
    } catch (e) {
      setErr((e as Error).message || 'Đặt hàng thất bại');
    }
    setBusy(false);
  };

  if (done) {
    return (
      <Page>
        <OrderPlaced code={done.code} total={done.total} method={done.method} autoPay />
      </Page>
    );
  }

  if (cart.items.length === 0) return <Page><Empty text="Giỏ hàng trống." /></Page>;

  return (
    <Page>
      <Container style={{ marginTop: 32, flexDirection: wide ? 'row' : 'column', gap: 40 }}>
        <View style={{ flex: 1 }}>
          <Text style={s.h}>THÔNG TIN GIAO HÀNG</Text>
          <View style={s.hr} />
          <Field label="Họ và tên" value={form.customer_name} onChangeText={set('customer_name')} />
          <Field label="Số điện thoại" value={form.phone} onChangeText={set('phone')} keyboardType="phone-pad" />
          <Field label="Email" value={form.email} onChangeText={set('email')} keyboardType="email-address" autoCapitalize="none" />
          <Field label="Địa chỉ nhận hàng" value={form.address} onChangeText={set('address')} />
          <Field label="Ghi chú" value={form.note} onChangeText={set('note')} multiline />

          <Text style={[s.h, { marginTop: 20 }]}>PHƯƠNG THỨC THANH TOÁN</Text>
          <View style={s.hr} />
          {methods.map((m) => {
            const on = method === m.key;
            return (
              <Pressable key={m.key} onPress={() => setMethod(m.key)} style={[s.method, on && s.methodOn]}>
                <View style={[s.radio, on && s.radioOn]}>{on ? <View style={s.dot} /> : null}</View>
                <View style={{ flex: 1 }}>
                  <Text style={s.mTitle}>{m.title}</Text>
                  <Text style={s.mDesc}>{m.desc}</Text>
                </View>
                <Ionicons name={m.icon as keyof typeof Ionicons.glyphMap} size={26} color={on ? C.orange : '#888'} />
              </Pressable>
            );
          })}
          {err ? <Text style={{ color: C.red, marginTop: 10 }}>{err}</Text> : null}
        </View>

        <View style={[s.sum, wide && { width: 440 }]}>
          <Text style={s.h}>ĐƠN HÀNG</Text>
          <View style={s.hr} />
          {cart.items.map((i) => (
            <View key={i.key} style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10, gap: 10 }}>
              <Text style={{ flex: 1 }}>{i.name} {i.size ? `(${i.size})` : ''} × {i.qty}</Text>
              <Text style={{ fontWeight: '700' }}>{money(i.price * i.qty)}</Text>
            </View>
          ))}
          <Dashed />
          <Line l="Tạm tính" v={money(cart.subtotal)} />
          <Line l="Giảm" v={money(cart.discount)} />
          <Line l="Phí vận chuyển" v={cart.shipping ? money(cart.shipping) : 'Miễn phí'} />
          <Line l="Thanh toán" v={PAYMENT_METHOD_LABEL[method]} />
          <Dashed />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ fontSize: 20, fontWeight: '800' }}>TỔNG</Text>
            <Text style={{ fontSize: 24, fontWeight: '800' }}>{money(cart.total)}</Text>
          </View>
          <Text style={{ fontSize: 12, color: C.muted, marginTop: 6 }}>Giá cuối cùng được máy chủ xác nhận khi đặt hàng.</Text>
          <Button label={method === 'card' ? 'Đặt hàng và thanh toán' : 'Đặt hàng'} variant="orange" loading={busy} style={{ marginTop: 20 }} onPress={submit} />
        </View>
      </Container>
    </Page>
  );
}

function Line({ l, v }: { l: string; v: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8, gap: 12 }}>
      <Text style={{ color: '#666', fontSize: 16 }}>{l}</Text>
      <Text style={{ color: '#666', fontSize: 16, flexShrink: 1, textAlign: 'right' }}>{v}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  h: { fontSize: 22, fontWeight: '800' },
  hr: { borderTopWidth: 2, borderTopColor: C.black, marginTop: 12, marginBottom: 20 },
  sum: { backgroundColor: C.panel, padding: 24, alignSelf: 'flex-start', width: '100%' },
  method: { flexDirection: 'row', alignItems: 'center', gap: 14, borderWidth: 1, borderColor: C.border, padding: 14, marginBottom: 10 },
  methodOn: { borderColor: C.orange, backgroundColor: '#fff6f2' },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: '#999', alignItems: 'center', justifyContent: 'center' },
  radioOn: { borderColor: C.orange },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.orange },
  mTitle: { fontSize: 16, fontWeight: '800', color: C.black },
  mDesc: { fontSize: 13, color: C.muted, marginTop: 2 },
});
