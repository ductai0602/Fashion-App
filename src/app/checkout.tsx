import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button, Container, Dashed, Empty, Field, Page } from '../components/ui';
import { money } from '../lib/format';
import { C } from '../lib/theme';
import { useBreakpoint } from '../lib/useBreakpoint';
import { placeOrder } from '../services/orderService';
import { useAuth } from '../store/auth';
import { useCart } from '../store/cart';

export default function Checkout() {
  const router = useRouter();
  const { wide } = useBreakpoint();
  const cart = useCart();
  const { session, name } = useAuth();
  const [form, setForm] = useState({ customer_name: name, phone: '', email: session?.user.email ?? '', address: '', note: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState('');

  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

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
      const code = await placeOrder({ ...form, promo_code: cart.promo?.code ?? null, items: cart.items });
      cart.clear();
      setDone(code);
    } catch (e) {
      setErr((e as Error).message || 'Đặt hàng thất bại');
    }
    setBusy(false);
  };

  if (done) {
    return (
      <Page>
        <Container style={{ marginTop: 64, alignItems: 'center' }}>
          <Text style={{ fontSize: 32, fontWeight: '900' }}>CẢM ƠN BẠN ĐÃ ĐẶT HÀNG!</Text>
          <Text style={{ marginTop: 16, fontSize: 18 }}>Mã đơn hàng của bạn:</Text>
          <Text style={{ fontSize: 34, fontWeight: '900', color: C.orange, marginVertical: 8 }}>{done}</Text>
          <Text style={{ color: C.muted, textAlign: 'center', maxWidth: 480 }}>Dùng mã đơn và số điện thoại để tra cứu tình trạng đơn hàng.</Text>
          <Button label="Tiếp tục mua sắm" style={{ marginTop: 28 }} onPress={() => router.replace('/products')} />
        </Container>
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
          <Text style={{ color: C.muted }}>Thanh toán khi nhận hàng (COD).</Text>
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
          <Dashed />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ fontSize: 20, fontWeight: '800' }}>TỔNG</Text>
            <Text style={{ fontSize: 24, fontWeight: '800' }}>{money(cart.total)}</Text>
          </View>
          <Text style={{ fontSize: 12, color: C.muted, marginTop: 6 }}>Giá cuối cùng được máy chủ xác nhận khi đặt hàng.</Text>
          <Button label="Đặt hàng" variant="orange" loading={busy} style={{ marginTop: 20 }} onPress={submit} />
        </View>
      </Container>
    </Page>
  );
}

function Line({ l, v }: { l: string; v: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
      <Text style={{ color: '#666', fontSize: 16 }}>{l}</Text>
      <Text style={{ color: '#666', fontSize: 16 }}>{v}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  h: { fontSize: 22, fontWeight: '800' },
  hr: { borderTopWidth: 2, borderTopColor: C.black, marginTop: 12, marginBottom: 20 },
  sum: { backgroundColor: C.panel, padding: 24, alignSelf: 'flex-start', width: '100%' },
});
