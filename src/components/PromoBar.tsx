import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { C } from '../lib/theme';

const MESSAGES = [
  'BUY 2 GET 10% OFF - ÁP DỤNG VỚI TẤT CẢ BASIC TEE',
  'BUY MORE PAY LESS - ÁP DỤNG KHI MUA PHỤ KIỆN',
  'FREE SHIPPING VỚI HOÁ ĐƠN TỪ 900K !',
];

export default function PromoBar() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % MESSAGES.length), 4500);
    return () => clearInterval(t);
  }, [i]);
  const step = (d: number) => setI((x) => (x + d + MESSAGES.length) % MESSAGES.length);
  return (
    <View style={s.bar}>
      <Pressable onPress={() => step(-1)} hitSlop={12} style={s.arrow}>
        <Ionicons name="chevron-back" size={18} color="#777" />
      </Pressable>
      <Text style={s.text} numberOfLines={2}>{MESSAGES[i]}</Text>
      <Pressable onPress={() => step(1)} hitSlop={12} style={s.arrow}>
        <Ionicons name="chevron-forward" size={18} color="#777" />
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  bar: { backgroundColor: C.promo, minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  arrow: { paddingHorizontal: 12 },
  text: { flex: 1, maxWidth: 800, textAlign: 'center', fontSize: 16, color: C.black },
});
