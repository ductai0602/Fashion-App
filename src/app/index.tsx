import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ProductGrid } from '../components/ProductCard';
import { Button, Container, Loading, Page, SectionTitle } from '../components/ui';
import { C, CATEGORIES } from '../lib/theme';
import { useBreakpoint } from '../lib/useBreakpoint';
import { listProducts } from '../services/productService';
import { Product } from '../types';

export default function Home() {
  const router = useRouter();
  const { wide } = useBreakpoint();
  const [fresh, setFresh] = useState<Product[] | null>(null);
  const [sale, setSale] = useState<Product[]>([]);

  useEffect(() => {
    listProducts({ limit: 8 }).then(setFresh).catch(() => setFresh([]));
    listProducts({ status: 'sale', limit: 4 }).then(setSale).catch(() => {});
  }, []);

  const cols = wide ? 4 : 2;

  return (
    <Page>
      {/* Hero */}
      <View style={[s.hero, { height: wide ? 520 : 360 }]}>
        <View style={s.heroInner}>
          <Text style={s.heroKicker}>DISCOVER</Text>
          <Text style={[s.heroTitle, { fontSize: wide ? 150 : 84 }]}>YOU</Text>
          <Text style={s.heroSub}>Bộ sưu tập mới — sneaker, thể thao và phụ kiện cho mọi hành trình.</Text>
          <Button label="Khám phá ngay" onPress={() => router.push('/products')} style={{ alignSelf: 'flex-start', marginTop: 18 }} />
        </View>
      </View>

      {/* Free shipping banner */}
      <Container style={{ marginTop: 32 }}>
        <View style={s.ship}>
          <Text style={[s.shipTitle, { fontSize: wide ? 80 : 40 }]}>FREE SHIPPING</Text>
          <Text style={s.shipSub}>VỚI HOÁ ĐƠN TỪ 900K!</Text>
        </View>
      </Container>

      {/* Categories */}
      <Container style={{ marginTop: 48 }}>
        <SectionTitle>Danh mục</SectionTitle>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {CATEGORIES.map((c) => (
            <Button key={c} variant="outline" small label={c} onPress={() => router.push(`/products?category=${encodeURIComponent(c)}` as never)} />
          ))}
        </View>
      </Container>

      <Container style={{ marginTop: 48 }}>
        <SectionTitle action={{ label: 'Xem tất cả', onPress: () => router.push('/products') }}>Hàng mới về</SectionTitle>
        {fresh === null ? <Loading /> : <ProductGrid products={fresh} cols={cols} />}
      </Container>

      {sale.length > 0 ? (
        <Container style={{ marginTop: 24 }}>
          <SectionTitle action={{ label: 'Xem tất cả', onPress: () => router.push('/products?status=sale') }}>Sale off</SectionTitle>
          <ProductGrid products={sale} cols={cols} />
        </Container>
      ) : null}
    </Page>
  );
}

const s = StyleSheet.create({
  hero: { backgroundColor: '#d9ccb5', justifyContent: 'center' },
  heroInner: { width: '100%', maxWidth: 1240, alignSelf: 'center', paddingHorizontal: 32 },
  heroKicker: { fontSize: 18, fontWeight: '900', letterSpacing: 6, color: C.black },
  heroTitle: { fontWeight: '900', color: C.black, lineHeight: undefined, letterSpacing: -4 },
  heroSub: { fontSize: 16, color: '#333', maxWidth: 460 },
  ship: { backgroundColor: C.green, alignItems: 'center', paddingVertical: 36 },
  shipTitle: { color: C.yellow, fontWeight: '900', fontStyle: 'italic' },
  shipSub: { color: C.yellow, fontWeight: '800', fontStyle: 'italic', letterSpacing: 4, fontSize: 18 },
});
