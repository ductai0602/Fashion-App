import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ProductGrid } from '../../components/ProductCard';
import { Container, Empty, Loading, Page } from '../../components/ui';
import { C, CATEGORIES, PAGE_SIZE, STATUS_LABEL } from '../../lib/theme';
import { useBreakpoint } from '../../lib/useBreakpoint';
import { listProducts } from '../../services/productService';
import { Product } from '../../types';

const STATUSES: ('in_stock' | 'pre_order' | 'sale')[] = ['in_stock', 'pre_order', 'sale'];

export default function Catalog() {
  const router = useRouter();
  const { wide } = useBreakpoint();
  const params = useLocalSearchParams<{ gender?: string; category?: string; status?: string; q?: string }>();
  const { gender, category, status, q } = params;
  const [products, setProducts] = useState<Product[] | null>(null);
  const [err, setErr] = useState('');
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const reqId = useRef(0); // số thứ tự yêu cầu: bỏ qua kết quả của yêu cầu cũ khi đổi bộ lọc
  const busy = useRef(false);

  // Tải trang đầu tiên mỗi khi đổi bộ lọc
  useEffect(() => {
    const id = ++reqId.current;
    busy.current = false;
    setLoadingMore(false);
    setProducts(null);
    setErr('');
    setHasMore(false);
    listProducts({ gender, category, status, q, limit: PAGE_SIZE, offset: 0 })
      .then((r) => {
        if (id !== reqId.current) return;
        setProducts(r);
        setHasMore(r.length === PAGE_SIZE);
      })
      .catch((e: Error) => {
        if (id !== reqId.current) return;
        setErr(e.message);
        setProducts([]);
      });
  }, [gender, category, status, q]);

  // Tải thêm PAGE_SIZE sản phẩm tiếp theo (được gọi khi cuộn gần cuối trang)
  const loadMore = useCallback(() => {
    if (busy.current || !hasMore || products === null) return;
    busy.current = true;
    setLoadingMore(true);
    const id = reqId.current;
    listProducts({ gender, category, status, q, limit: PAGE_SIZE, offset: products.length })
      .then((r) => {
        if (id !== reqId.current) return;
        setProducts((prev) => {
          const seen = new Set((prev ?? []).map((p) => p.id));
          return [...(prev ?? []), ...r.filter((p) => !seen.has(p.id))];
        });
        setHasMore(r.length === PAGE_SIZE);
      })
      .catch((e: Error) => {
        if (id !== reqId.current) return;
        setErr(e.message);
        setHasMore(false);
      })
      .finally(() => {
        if (id !== reqId.current) return;
        busy.current = false;
        setLoadingMore(false);
      });
  }, [gender, category, status, q, hasMore, products]);

  const go = (next: Partial<typeof params>) => {
    const merged: Record<string, string | undefined> = { gender, category, status, q, ...next };
    const qs = Object.entries(merged)
      .filter(([, v]) => v)
      .map(([k, v]) => `${k}=${encodeURIComponent(v as string)}`)
      .join('&');
    router.push(`/products${qs ? `?${qs}` : ''}` as never);
  };

  const tab = (label: string, val: string | undefined) => {
    const active = (gender ?? undefined) === val;
    return (
      <Pressable key={label} onPress={() => go({ gender: val })} style={s.tabWrap}>
        <Text style={[s.tab, active && { color: C.black }]}>{label}</Text>
      </Pressable>
    );
  };

  const sidebar = (
    <View style={{ width: wide ? 340 : '100%', paddingRight: wide ? 36 : 0, marginBottom: 24 }}>
      <View style={{ flexDirection: 'row', marginBottom: 20 }}>
        {tab('TẤT CẢ', undefined)}
        {tab('NAM', 'nam')}
        {tab('NỮ', 'nu')}
      </View>
      <View style={s.group}>
        {CATEGORIES.map((c) => (
          <Pressable key={c} onPress={() => go({ category: category === c ? undefined : c })}>
            <Text style={[s.cat, category === c && { color: C.orange, fontWeight: '800' }]}>{c}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={s.filterTitle}>TRẠNG THÁI ⌃</Text>
      {STATUSES.map((st) => (
        <Pressable key={st} onPress={() => go({ status: status === st ? undefined : st })} style={s.check}>
          <View style={[s.box, status === st && { backgroundColor: C.orange, borderColor: C.orange }]} />
          <Text style={{ fontSize: 15 }}>{STATUS_LABEL[st]}</Text>
        </Pressable>
      ))}
    </View>
  );

  return (
    <Page onEndReached={loadMore}>
      <Container style={{ marginTop: 32, flexDirection: wide ? 'row' : 'column' }}>
        {sidebar}
        <View style={{ flex: 1 }}>
          <View style={s.banner}>
            <Text style={[s.bannerTitle, { fontSize: wide ? 64 : 34 }]}>FREE SHIPPING</Text>
            <Text style={s.bannerSub}>VỚI HOÁ ĐƠN TỪ 900K!</Text>
          </View>
          {q ? <Text style={{ marginBottom: 16 }}>Kết quả cho “{q}”</Text> : null}
          {err ? <Text style={{ color: C.red, marginBottom: 12 }}>Lỗi tải dữ liệu: {err}</Text> : null}
          {products === null ? (
            <Loading />
          ) : products.length === 0 ? (
            <Empty text="Không có sản phẩm phù hợp." />
          ) : (
            <>
              <ProductGrid products={products} cols={wide ? 3 : 2} />
              {loadingMore ? <Loading /> : null}
              {!hasMore && products.length > PAGE_SIZE ? (
                <Text style={{ textAlign: 'center', color: C.muted, marginVertical: 12 }}>Đã hiển thị tất cả {products.length} sản phẩm</Text>
              ) : null}
            </>
          )}
        </View>
      </Container>
    </Page>
  );
}

const s = StyleSheet.create({
  tabWrap: { paddingRight: 18, marginRight: 18, borderRightWidth: 1, borderRightColor: '#ddd' },
  tab: { fontSize: 24, fontWeight: '800', color: '#8a8a8a' },
  group: { borderTopWidth: 2, borderBottomWidth: 2, borderColor: C.black, paddingVertical: 14, marginBottom: 20 },
  cat: { fontSize: 16, paddingVertical: 8, paddingLeft: 12, color: C.black },
  filterTitle: { color: C.orange, fontWeight: '800', fontSize: 22, marginBottom: 10 },
  check: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  box: { width: 18, height: 18, borderWidth: 1, borderColor: '#999' },
  banner: { backgroundColor: C.green, alignItems: 'center', paddingVertical: 28, marginBottom: 28 },
  bannerTitle: { color: C.yellow, fontWeight: '900', fontStyle: 'italic' },
  bannerSub: { color: C.yellow, fontWeight: '800', fontStyle: 'italic', letterSpacing: 3 },
});
