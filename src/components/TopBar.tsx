import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C } from '../lib/theme';
import { useAuth } from '../store/auth';
import { useCart } from '../store/cart';

export default function TopBar() {
  const insets = useSafeAreaInsets();
  const { count } = useCart();
  const { session, name, isAdmin } = useAuth();

  const item = (icon: keyof typeof Ionicons.glyphMap, label: string, href: string) => (
    <Link href={href as never} style={s.item}>
      <Ionicons name={icon} size={15} color={C.white} />
      <Text style={s.text}>  {label}</Text>
    </Link>
  );

  return (
    <View style={[s.bar, { paddingTop: insets.top }]}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.row}>
        {isAdmin ? item('construct-outline', 'Quản trị', '/admin') : null}
        {item('cube-outline', 'Tra cứu đơn hàng', '/orders')}
        {item('location-sharp', 'Tìm cửa hàng', '/stores')}
        {item('heart', 'Yêu thích', '/favorites')}
        {item('person', session ? name || 'Tài khoản' : 'Đăng nhập', '/login')}
        {item('basket', `Giỏ hàng (${count})`, '/cart')}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  bar: { backgroundColor: C.dark },
  row: { flexGrow: 1, justifyContent: 'flex-end', alignItems: 'center', paddingHorizontal: 16, height: 40, gap: 22 },
  item: { flexDirection: 'row', alignItems: 'center' },
  text: { color: C.white, fontSize: 13 },
});
