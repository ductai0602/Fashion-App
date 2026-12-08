import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Platform, StyleSheet, Text, View } from 'react-native';
import { money } from '../lib/format';
import { BANK, PAYMENT_STATUS_LABEL, vietQrUrl } from '../lib/payment';
import { C } from '../lib/theme';
import { getPaymentStatus, startCardPayment } from '../services/orderService';
import { PaymentMethod, PaymentStatus } from '../types';
import { Button, Container } from './ui';

type Props = {
  code: string;
  total: number;
  method: PaymentMethod;
  title?: string;
  autoPay?: boolean; // method = card: tự chuyển sang cổng thanh toán ngay khi mở
};

/** Màn hình sau khi đặt hàng: hiện mã đơn + hướng dẫn thanh toán theo phương thức + theo dõi trạng thái. */
export default function OrderPlaced({ code, total, method, title = 'CẢM ƠN BẠN ĐÃ ĐẶT HÀNG!', autoPay }: Props) {
  const router = useRouter();
  const [status, setStatus] = useState<PaymentStatus | null>(method === 'cod' ? null : 'unpaid');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  // Hỏi cơ sở dữ liệu mỗi 4 giây cho tới khi đơn được ghi nhận đã thanh toán
  useEffect(() => {
    if (method === 'cod' || status === 'paid') return;
    let stop = false;
    const tick = async () => {
      try {
        const s = await getPaymentStatus(code);
        if (!stop && s) setStatus(s);
      } catch {}
    };
    tick();
    const t = setInterval(tick, 4000);
    return () => { stop = true; clearInterval(t); };
  }, [code, method, status]);

  const payCard = useCallback(async () => {
    setBusy(true);
    setErr('');
    try {
      const url = await startCardPayment(code);
      if (Platform.OS === 'web') window.location.href = url;
      else await Linking.openURL(url);
    } catch (e) {
      setErr((e as Error).message);
    }
    setBusy(false);
  }, [code]);

  useEffect(() => {
    if (autoPay && method === 'card') payCard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const paid = status === 'paid';

  return (
    <Container style={{ marginTop: 48, alignItems: 'center', maxWidth: 560 }}>
      <Text style={s.title}>{title}</Text>
      <Text style={{ marginTop: 14, fontSize: 16 }}>Mã đơn hàng của bạn:</Text>
      <Text selectable style={s.code}>{code}</Text>

      {method === 'cod' ? (
        <Text style={s.note}>Bạn sẽ thanh toán {money(total)} bằng tiền mặt khi nhận hàng.</Text>
      ) : null}

      {method === 'bank_qr' && !paid ? (
        <View style={s.card}>
          <Text style={s.cardTitle}>QUÉT MÃ ĐỂ CHUYỂN KHOẢN</Text>
          <Image source={{ uri: vietQrUrl(total, code) }} style={s.qr} contentFit="contain" />
          <Row k="Ngân hàng" v={BANK.bankName} />
          <Row k="Số tài khoản" v={BANK.accountNo} />
          <Row k="Chủ tài khoản" v={BANK.accountName} />
          <Row k="Số tiền" v={money(total)} />
          <Row k="Nội dung" v={code} strong />
          <Text style={s.warn}>Vui lòng giữ đúng nội dung chuyển khoản để cửa hàng đối soát. Trạng thái sẽ cập nhật sau khi cửa hàng xác nhận đã nhận tiền.</Text>
        </View>
      ) : null}

      {method === 'card' && !paid ? (
        <View style={{ width: '100%', marginTop: 16 }}>
          <Text style={s.note}>Bạn sẽ được chuyển tới cổng thanh toán VNPay để nhập thông tin thẻ. Cửa hàng không lưu số thẻ của bạn.</Text>
          <Button label="Thanh toán bằng thẻ" variant="orange" loading={busy} onPress={payCard} style={{ marginTop: 14 }} />
        </View>
      ) : null}

      {err ? <Text style={{ color: C.red, marginTop: 12, textAlign: 'center' }}>{err}</Text> : null}

      {status ? (
        <View style={[s.status, paid ? { backgroundColor: '#e6f6ed' } : status === 'failed' ? { backgroundColor: '#fdeaea' } : null]}>
          {!paid && status !== 'failed' ? <ActivityIndicator color={C.orange} style={{ marginRight: 10 }} /> : null}
          <Text style={[s.statusText, paid && { color: C.green }, status === 'failed' && { color: C.red }]}>
            {paid ? '✓ Đã nhận thanh toán' : PAYMENT_STATUS_LABEL[status]}
          </Text>
        </View>
      ) : null}

      <View style={{ flexDirection: 'row', gap: 12, marginTop: 28, flexWrap: 'wrap', justifyContent: 'center' }}>
        <Button label="Tiếp tục mua sắm" onPress={() => router.replace('/products')} />
        <Button label="Tra cứu đơn hàng" variant="outline" onPress={() => router.push('/orders')} />
      </View>
    </Container>
  );
}

function Row({ k, v, strong }: { k: string; v: string; strong?: boolean }) {
  return (
    <View style={s.row}>
      <Text style={s.k}>{k}</Text>
      <Text selectable style={[s.v, strong && { color: C.orange }]}>{v}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '900', textAlign: 'center' },
  code: { fontSize: 34, fontWeight: '900', color: C.orange, marginVertical: 8 },
  note: { color: '#555', textAlign: 'center', fontSize: 15, marginTop: 4 },
  card: { width: '100%', backgroundColor: C.panel, padding: 20, marginTop: 20, alignItems: 'center' },
  cardTitle: { fontSize: 18, fontWeight: '800', marginBottom: 12 },
  qr: { width: 280, height: 280, backgroundColor: C.white, marginBottom: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', paddingVertical: 5, gap: 12 },
  k: { color: C.muted, fontSize: 15 },
  v: { fontWeight: '700', fontSize: 15, flexShrink: 1, textAlign: 'right' },
  warn: { color: '#666', fontSize: 13, marginTop: 12, textAlign: 'center' },
  status: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f3f3f3', paddingVertical: 12, paddingHorizontal: 18, marginTop: 20 },
  statusText: { fontWeight: '800', fontSize: 16 },
});
