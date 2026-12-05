import { Ionicons } from '@expo/vector-icons';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import ProductImage from '../../components/ProductImage';
import { Button, Container, Dashed, Empty, Loading, Page } from '../../components/ui';
import { dateVN, effectivePrice, money } from '../../lib/format';
import { C, STATUS_LABEL } from '../../lib/theme';
import { useBreakpoint } from '../../lib/useBreakpoint';
import { getProduct } from '../../services/productService';
import { useCart } from '../../store/cart';
import { useFavorites } from '../../store/favorites';
import { Product } from '../../types';

export default function ProductDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { wide } = useBreakpoint();
  const cart = useCart();
  const fav = useFavorites();

  const [p, setP] = useState<Product | null | undefined>(undefined);
  const [img, setImg] = useState(0);
  const [size, setSize] = useState('');
  const [color, setColor] = useState('');
  const [qty, setQty] = useState(1);
  const [info, setInfo] = useState(true);
  const [warn, setWarn] = useState('');

  useEffect(() => {
    setP(undefined);
    getProduct(id).then((x) => {
      setP(x);
      setImg(0);
      setSize(x?.sizes[0] ?? '');
      setColor(x?.colors[0]?.name ?? '');
      setQty(1);
    }).catch(() => setP(null));
  }, [id]);

  if (p === undefined) return <Page><Loading /></Page>;
  if (p === null) return <Page><Empty text="Không tìm thấy sản phẩm." /></Page>;

  const price = effectivePrice(p);
  const images = p.images.length ? p.images : [''];

  const addToCart = (): boolean => {
    if (p.sizes.length && !size) {
      setWarn('Vui lòng chọn size');
      return false;
    }
    setWarn('');
    cart.add({ productId: p.id, name: p.name, image: p.images[0] ?? '', price, size, color, qty, status: p.status });
    return true;
  };

  return (
    <Page>
      <Container style={{ marginTop: 28 }}>
        <View style={s.crumbs}>
          <Link href={`/products?category=${encodeURIComponent(p.category)}` as never} style={s.crumb}>{p.category}</Link>
          <Text style={s.crumbSep}>|</Text>
          <Text style={[s.crumb, { fontWeight: '800' }]}>{p.name}</Text>
        </View>

        <View style={{ flexDirection: wide ? 'row' : 'column', gap: 40, marginTop: 32 }}>
          {/* Gallery */}
          <View style={{ flex: wide ? 1.1 : undefined }}>
            <ProductImage uri={images[img]} label={p.name} />
            {images.length > 1 ? (
              <View style={{ flexDirection: 'row', gap: 6, marginTop: 6 }}>
                {images.slice(0, 4).map((u, i) => (
                  <Pressable key={i} style={{ flex: 1 }} onPress={() => setImg(i)}>
                    <ProductImage uri={u} label={p.name} style={i === img ? { borderWidth: 2, borderColor: C.orange } : undefined} />
                  </Pressable>
                ))}
              </View>
            ) : null}
          </View>

          {/* Info */}
          <View style={{ flex: wide ? 1 : undefined }}>
            <Text style={[s.title, { fontSize: wide ? 34 : 26 }]}>{p.name.toUpperCase()}</Text>
            <View style={s.metaRow}>
              <Text style={s.meta}>Mã sản phẩm: <Text style={s.bold}>{p.code}</Text></Text>
              <Text style={s.meta}>Tình trạng: <Text style={s.bold}>{STATUS_LABEL[p.status]}</Text></Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 12, marginTop: 24 }}>
              <Text style={s.price}>{money(price)}</Text>
              {price < p.price ? <Text style={s.old}>{money(p.price)}</Text> : null}
            </View>
            <Dashed />
            <Text style={s.desc}>{p.description}</Text>
            <Dashed />

            {p.colors.length > 0 ? (
              <>
                <View style={{ flexDirection: 'row', gap: 12 }}>
                  {p.colors.map((c) => (
                    <Pressable key={c.name} onPress={() => setColor(c.name)} accessibilityLabel={c.name}
                      style={[s.swatch, { backgroundColor: c.hex }, color === c.name && { borderColor: C.black, borderWidth: 2 }]} />
                  ))}
                </View>
                <Dashed />
              </>
            ) : null}

            <View style={{ flexDirection: 'row', gap: 20 }}>
              {p.sizes.length > 0 ? (
                <View style={{ flex: 1 }}>
                  <Text style={s.label}>SIZE</Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
                    {p.sizes.map((z) => (
                      <Pressable key={z} onPress={() => setSize(z)} style={[s.chip, size === z && { backgroundColor: C.black }]}>
                        <Text style={[s.chipText, size === z && { color: C.white }]}>{z}</Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              ) : null}
              <View>
                <Text style={s.label}>SỐ LƯỢNG</Text>
                <View style={[s.stepper, { marginTop: 8 }]}>
                  <Pressable onPress={() => setQty((q) => Math.max(1, q - 1))} style={s.stepBtn}><Ionicons name="remove" size={18} /></Pressable>
                  <Text style={s.stepVal}>{qty}</Text>
                  <Pressable onPress={() => setQty((q) => Math.min(99, q + 1))} style={s.stepBtn}><Ionicons name="add" size={18} /></Pressable>
                </View>
              </View>
            </View>
            {warn ? <Text style={{ color: C.red, marginTop: 10 }}>{warn}</Text> : null}

            <Button label="Thêm vào giỏ hàng" style={{ marginTop: 22 }} onPress={() => { addToCart(); }} />
            <Button label="Thanh toán" variant="orange" style={{ marginTop: 14 }} onPress={() => { if (addToCart()) router.push('/cart'); }} />
            <Pressable onPress={() => fav.toggle(p.id)} style={s.favRow}>
              <Ionicons name={fav.has(p.id) ? 'heart' : 'heart-outline'} size={20} color={C.orange} />
              <Text style={{ color: C.orange, fontWeight: '700' }}>{fav.has(p.id) ? 'Đã yêu thích' : 'Thêm vào yêu thích'}</Text>
            </Pressable>

            {p.ship_date ? <Text style={s.ship}>Sản phẩm sẽ được giao đi từ ngày {dateVN(p.ship_date)}</Text> : null}

            <View style={{ borderTopWidth: 2, borderTopColor: C.black, marginTop: 20 }} />
            <Pressable onPress={() => setInfo((v) => !v)} style={{ paddingVertical: 18 }}>
              <Text style={s.infoTitle}>THÔNG TIN SẢN PHẨM {info ? '⌃' : '⌄'}</Text>
            </Pressable>
            {info ? (
              <View style={{ borderTopWidth: 1, borderStyle: 'dashed', borderColor: '#bbb', paddingTop: 16, gap: 8 }}>
                <Text style={s.desc}>{p.description}</Text>
                <Text style={s.desc}>Danh mục: {p.category}</Text>
              </View>
            ) : null}
          </View>
        </View>
      </Container>
    </Page>
  );
}

const s = StyleSheet.create({
  crumbs: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', borderBottomWidth: 2, borderBottomColor: C.black, paddingBottom: 12 },
  crumb: { fontSize: 16, color: C.black },
  crumbSep: { marginHorizontal: 10, color: '#aaa' },
  title: { fontWeight: '800', color: C.black },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', marginTop: 24, gap: 8 },
  meta: { fontSize: 16, color: C.black },
  bold: { fontWeight: '800' },
  price: { color: C.orange, fontWeight: '800', fontSize: 28 },
  old: { color: C.muted, fontSize: 16, textDecorationLine: 'line-through' },
  desc: { fontSize: 16, lineHeight: 28, color: C.black },
  swatch: { width: 38, height: 38, borderWidth: 1, borderColor: '#ddd' },
  label: { fontSize: 22, fontWeight: '800', color: C.black },
  chip: { minWidth: 48, paddingVertical: 10, paddingHorizontal: 12, alignItems: 'center', borderWidth: 1, borderColor: '#999' },
  chipText: { fontWeight: '700', fontSize: 15 },
  stepper: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#999' },
  stepBtn: { padding: 10 },
  stepVal: { minWidth: 36, textAlign: 'center', fontWeight: '700', fontSize: 16 },
  favRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 16 },
  ship: { color: C.orange, fontSize: 17, marginTop: 18 },
  infoTitle: { color: C.orange, fontWeight: '800', fontSize: 24 },
});
