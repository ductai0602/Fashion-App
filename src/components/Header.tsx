import { Ionicons } from '@expo/vector-icons';
import { Link, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { BRAND_NAME, C, CATEGORIES } from '../lib/theme';
import { useBreakpoint } from '../lib/useBreakpoint';

type Nav = { label: string; href: string; sub?: { label: string; href: string }[] };

const catHref = (c: string) => `/products?category=${encodeURIComponent(c)}`;

const NAV: Nav[] = [
  { label: 'Sản phẩm', href: '/products', sub: CATEGORIES.map((c) => ({ label: c, href: catHref(c) })) },
  { label: 'Nam', href: '/products?gender=nam', sub: CATEGORIES.map((c) => ({ label: c, href: `/products?gender=nam&category=${encodeURIComponent(c)}` })) },
  { label: 'Nữ', href: '/products?gender=nu', sub: CATEGORIES.map((c) => ({ label: c, href: `/products?gender=nu&category=${encodeURIComponent(c)}` })) },
  { label: 'Sale off', href: '/products?status=sale' },
];

function Logo() {
  return (
    <Link href="/" style={s.logo}>
      {BRAND_NAME}
      <Text style={{ fontSize: 10 }}>®</Text>
    </Link>
  );
}

function Search({ full }: { full?: boolean }) {
  const router = useRouter();
  const [q, setQ] = useState('');
  const go = () => router.push(`/products?q=${encodeURIComponent(q.trim())}` as never);
  return (
    <View style={[s.search, full && { width: '100%' }]}>
      <Ionicons name="search-outline" size={20} color="#555" />
      <TextInput value={q} onChangeText={setQ} onSubmitEditing={go} placeholder="Tìm kiếm" placeholderTextColor="#999" style={s.searchInput} returnKeyType="search" />
    </View>
  );
}

function DesktopNavItem({ item }: { item: Nav }) {
  const [open, setOpen] = useState(false);
  const hover = Platform.OS === 'web' ? { onHoverIn: () => setOpen(true), onHoverOut: () => setOpen(false) } : {};
  return (
    <View style={s.navWrap} {...(hover as object)}>
      <Link href={item.href as never} style={s.navText} onPress={() => setOpen(false)}>
        {item.label.toUpperCase()}
        {item.sub ? '  ⌄' : ''}
      </Link>
      {open && item.sub ? (
        <View style={s.dropdown}>
          {item.sub.map((sub) => (
            <Link key={sub.label} href={sub.href as never} style={s.dropItem} onPress={() => setOpen(false)}>
              {sub.label}
            </Link>
          ))}
        </View>
      ) : null}
    </View>
  );
}

export default function Header() {
  const { wide } = useBreakpoint();
  const [menu, setMenu] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  if (wide) {
    return (
      <View style={[s.header, { height: 112, paddingHorizontal: 48 }]}>
        <Logo />
        <View style={s.navRow}>
          {NAV.map((n, i) => (
            <React.Fragment key={n.label}>
              {i > 0 ? <View style={s.sep} /> : null}
              <DesktopNavItem item={n} />
            </React.Fragment>
          ))}
          <View style={s.sep} />
          <Link href="/products?status=pre_order" style={s.discover}>
            DISCOVER{'\n'}YOU
          </Link>
        </View>
        <Search />
      </View>
    );
  }

  return (
    <View style={s.header}>
      <View style={s.mobileRow}>
        <Logo />
        <Pressable onPress={() => setMenu((m) => !m)} hitSlop={10} accessibilityLabel="Menu">
          <Ionicons name={menu ? 'close' : 'menu'} size={30} color={C.black} />
        </Pressable>
      </View>
      {menu ? (
        <View style={s.mobilePanel}>
          <Search full />
          {NAV.map((n) => (
            <View key={n.label}>
              <View style={s.mobileItem}>
                <Link href={n.href as never} style={s.mobileText} onPress={() => setMenu(false)}>
                  {n.label.toUpperCase()}
                </Link>
                {n.sub ? (
                  <Pressable onPress={() => setExpanded(expanded === n.label ? null : n.label)} hitSlop={10}>
                    <Ionicons name={expanded === n.label ? 'chevron-up' : 'chevron-down'} size={20} />
                  </Pressable>
                ) : null}
              </View>
              {expanded === n.label
                ? n.sub?.map((sub) => (
                    <Link key={sub.label} href={sub.href as never} style={s.mobileSub} onPress={() => setMenu(false)}>
                      {sub.label}
                    </Link>
                  ))
                : null}
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  header: { backgroundColor: C.white, zIndex: 30, elevation: 30, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' },
  logo: { fontSize: 36, fontWeight: '900', fontStyle: 'italic', color: C.black, letterSpacing: -1 },
  navRow: { flexDirection: 'row', alignItems: 'center' },
  navWrap: { position: 'relative', paddingHorizontal: 18, justifyContent: 'center', height: 60 },
  navText: { fontSize: 22, fontWeight: '800', color: C.black },
  sep: { width: 1, height: 28, backgroundColor: '#ddd' },
  discover: { fontSize: 20, fontWeight: '900', lineHeight: 22, color: C.black, paddingHorizontal: 18, letterSpacing: 1 },
  dropdown: { position: 'absolute', top: 60, left: 0, minWidth: 260, backgroundColor: C.white, borderWidth: 1, borderColor: C.border, paddingVertical: 8, zIndex: 50, elevation: 50 },
  dropItem: { paddingHorizontal: 18, paddingVertical: 9, fontSize: 15, color: C.black },
  search: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: C.border, paddingHorizontal: 12, width: 350, height: 50, gap: 8, backgroundColor: C.white },
  searchInput: { flex: 1, fontSize: 14, color: C.text, height: '100%' as unknown as number },
  mobileRow: { width: '100%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, height: 60 },
  mobilePanel: { width: '100%', paddingHorizontal: 16, paddingBottom: 12, gap: 4 },
  mobileItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#eee' },
  mobileText: { fontSize: 18, fontWeight: '800', color: C.black },
  mobileSub: { paddingVertical: 8, paddingLeft: 14, fontSize: 15, color: '#333' },
});
