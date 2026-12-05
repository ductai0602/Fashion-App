import React from 'react';
import { Text, View } from 'react-native';
import { Container, Page, SectionTitle } from '../components/ui';
import { C } from '../lib/theme';

// TODO: thay bằng danh sách cửa hàng thật (hoặc bảng `stores` trong Supabase)
const STORES = [
  { name: 'Cửa hàng Đà Nẵng', addr: '123 Đường Ví dụ, Quận Cẩm Lệ, Đà Nẵng', hours: '9:00 – 21:30' },
  { name: 'Cửa hàng TP.HCM', addr: '456 Đường Ví dụ, Quận 1, TP.HCM', hours: '9:00 – 22:00' },
];

export default function Stores() {
  return (
    <Page>
      <Container style={{ marginTop: 32, maxWidth: 760 }}>
        <SectionTitle>Tìm cửa hàng</SectionTitle>
        {STORES.map((s) => (
          <View key={s.name} style={{ borderBottomWidth: 1, borderBottomColor: C.border, paddingVertical: 16 }}>
            <Text style={{ fontWeight: '800', fontSize: 18 }}>{s.name}</Text>
            <Text style={{ marginTop: 4 }}>{s.addr}</Text>
            <Text style={{ color: C.muted }}>Giờ mở cửa: {s.hours}</Text>
          </View>
        ))}
      </Container>
    </Page>
  );
}
