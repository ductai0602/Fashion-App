import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Button, Container, Empty, Field, Page, SectionTitle } from '../components/ui';
import { dateVN, money } from '../lib/format';
import { C, ORDER_STATUS_LABEL } from '../lib/theme';
import { listMyOrders, lookupOrder } from '../services/orderService';
import { useAuth } from '../store/auth';
import { Order } from '../types';

function OrderCard({ o }: { o: Order }) {
  return (
    <View style={{ borderWidth: 1, borderColor: C.border, padding: 16, marginBottom: 16 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ fontWeight: '800', fontSize: 18 }}>{o.code}</Text>
        <Text style={{ color: C.orange, fontWeight: '800' }}>{ORDER_STATUS_LABEL[o.status]}</Text>
      </View>
      <Text style={{ color: C.muted, marginBottom: 8 }}>{dateVN(o.created_at)} · {o.customer_name} · {o.address}</Text>
      {o.items.map((i, k) => (
        <Text key={k}>{i.name} {i.size ? `(${i.size})` : ''} × {i.qty} — {money(i.unit_price * i.qty)}</Text>
      ))}
      <Text style={{ fontWeight: '800', marginTop: 8 }}>Tổng: {money(o.total)}</Text>
    </View>
  );
}

export default function Orders() {
  const { session } = useAuth();
  const [mine, setMine] = useState<Order[]>([]);
  const [code, setCode] = useState('');
  const [phone, setPhone] = useState('');
  const [found, setFound] = useState<Order | null>(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (session) listMyOrders().then(setMine).catch(() => {});
  }, [session]);

  const search = async () => {
    setBusy(true);
    setMsg('');
    setFound(null);
    try {
      const o = await lookupOrder(code, phone);
      if (o) setFound(o);
      else setMsg('Không tìm thấy đơn hàng. Kiểm tra lại mã đơn và số điện thoại.');
    } catch (e) {
      setMsg((e as Error).message);
    }
    setBusy(false);
  };

  return (
    <Page>
      <Container style={{ marginTop: 32, maxWidth: 760 }}>
        <SectionTitle>Tra cứu đơn hàng</SectionTitle>
        <Field label="Mã đơn hàng" value={code} onChangeText={setCode} autoCapitalize="characters" />
        <Field label="Số điện thoại đặt hàng" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        <Button label="Tra cứu" loading={busy} onPress={search} disabled={!code.trim() || !phone.trim()} />
        {msg ? <Text style={{ color: C.red, marginTop: 12 }}>{msg}</Text> : null}
        {found ? <View style={{ marginTop: 20 }}><OrderCard o={found} /></View> : null}

        {session ? (
          <View style={{ marginTop: 40 }}>
            <SectionTitle>Đơn hàng của tôi</SectionTitle>
            {mine.length === 0 ? <Empty text="Chưa có đơn hàng nào." /> : mine.map((o) => <OrderCard key={o.code} o={o} />)}
          </View>
        ) : null}
      </Container>
    </Page>
  );
}
