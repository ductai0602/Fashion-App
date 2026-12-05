import React, { useEffect, useState } from 'react';
import { ProductGrid } from '../components/ProductCard';
import { Container, Empty, Loading, Page, SectionTitle } from '../components/ui';
import { useBreakpoint } from '../lib/useBreakpoint';
import { listProducts } from '../services/productService';
import { useFavorites } from '../store/favorites';
import { Product } from '../types';

export default function Favorites() {
  const { ids } = useFavorites();
  const { wide } = useBreakpoint();
  const [all, setAll] = useState<Product[] | null>(null);

  useEffect(() => {
    listProducts().then(setAll).catch(() => setAll([]));
  }, []);

  const items = (all ?? []).filter((p) => ids.includes(p.id));
  return (
    <Page>
      <Container style={{ marginTop: 32 }}>
        <SectionTitle>Yêu thích</SectionTitle>
        {all === null ? <Loading /> : items.length === 0 ? <Empty text="Bạn chưa có sản phẩm yêu thích." /> : <ProductGrid products={items} cols={wide ? 4 : 2} />}
      </Container>
    </Page>
  );
}
