import { Link } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BRAND_NAME, C } from '../lib/theme';
import { useBreakpoint } from '../lib/useBreakpoint';

export default function Footer() {
  const { wide } = useBreakpoint();
  const col = (title: string, links: [string, string][]) => (
    <View style={{ flex: 1, minWidth: 160, marginBottom: 20 }}>
      <Text style={s.h}>{title}</Text>
      {links.map(([label, href]) => (
        <Link key={label} href={href as never} style={s.link}>
          {label}
        </Link>
      ))}
    </View>
  );
  return (
    <View style={s.wrap}>
      <View style={[s.inner, { flexDirection: wide ? 'row' : 'column' }]}>
        <View style={{ flex: 1.4, marginBottom: 20 }}>
          <Text style={s.brand}>{BRAND_NAME}.</Text>
          <Text style={s.small}>Free shipping với hoá đơn từ 900K.</Text>
        </View>
        {col('Sản phẩm', [['Tất cả', '/products'], ['Nam', '/products?gender=nam'], ['Nữ', '/products?gender=nu'], ['Sale off', '/products?status=sale']])}
        {col('Hỗ trợ', [['Tra cứu đơn hàng', '/orders'], ['Tìm cửa hàng', '/stores'], ['Giỏ hàng', '/cart']])}
      </View>
      <Text style={s.copy}>© {new Date().getFullYear()} {BRAND_NAME}. All rights reserved.</Text>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { backgroundColor: C.dark, marginTop: 56, paddingTop: 36, paddingBottom: 20 },
  inner: { width: '100%', maxWidth: 1240, alignSelf: 'center', paddingHorizontal: 24, gap: 24 },
  brand: { color: C.white, fontSize: 30, fontWeight: '900', fontStyle: 'italic', marginBottom: 8 },
  h: { color: C.white, fontWeight: '800', textTransform: 'uppercase', marginBottom: 10 },
  link: { color: '#ccc', marginBottom: 6, fontSize: 14 },
  small: { color: '#bbb', fontSize: 14 },
  copy: { color: '#888', textAlign: 'center', marginTop: 12, fontSize: 12 },
});
