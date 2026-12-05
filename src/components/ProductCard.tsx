import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { effectivePrice, money } from '../lib/format';
import { C, STATUS_LABEL } from '../lib/theme';
import { useFavorites } from '../store/favorites';
import { Product } from '../types';
import ProductImage from './ProductImage';

export default function ProductCard({ product }: { product: Product }) {
  const fav = useFavorites();
  const liked = fav.has(product.id);
  const price = effectivePrice(product);
  const onSale = price < product.price;
  return (
    <View style={{ flex: 1 }}>
      <Link href={{ pathname: '/products/[id]', params: { id: product.id } }} asChild>
        <Pressable>
          <View>
            <ProductImage uri={product.images[0]} label={product.name} />
            {product.status !== 'in_stock' || onSale ? (
              <View style={s.badge}>
                <Text style={s.badgeText}>{onSale ? 'SALE' : STATUS_LABEL[product.status]}</Text>
              </View>
            ) : null}
          </View>
          <Text style={s.name} numberOfLines={2}>{product.name}</Text>
        </Pressable>
      </Link>
      <View style={s.row}>
        <View style={{ flex: 1 }}>
          <Text style={s.price}>{money(price)}</Text>
          {onSale ? <Text style={s.old}>{money(product.price)}</Text> : null}
        </View>
        <Pressable hitSlop={8} onPress={() => fav.toggle(product.id)} accessibilityLabel="Yêu thích">
          <Ionicons name={liked ? 'heart' : 'heart-outline'} size={22} color={liked ? C.orange : C.black} />
        </Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  badge: { position: 'absolute', top: 10, left: 10, backgroundColor: C.orange, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { color: C.white, fontSize: 11, fontWeight: '800' },
  name: { marginTop: 10, fontSize: 14, fontWeight: '700', color: C.black, minHeight: 36 },
  row: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  price: { color: C.orange, fontWeight: '800', fontSize: 15 },
  old: { color: C.muted, fontSize: 12, textDecorationLine: 'line-through' },
});

export function ProductGrid({ products, cols }: { products: Product[]; cols: number }) {
  const rows: Product[][] = [];
  for (let i = 0; i < products.length; i += cols) rows.push(products.slice(i, i + cols));
  return (
    <View>
      {rows.map((r, idx) => (
        <View key={idx} style={{ flexDirection: 'row', gap: 16, marginBottom: 28 }}>
          {r.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
          {Array.from({ length: cols - r.length }).map((_, k) => (
            <View key={`pad${k}`} style={{ flex: 1 }} />
          ))}
        </View>
      ))}
    </View>
  );
}
