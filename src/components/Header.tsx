import { Ionicons } from '@expo/vector-icons';
import { Link, usePathname, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { MENU } from '../data/menu';
import { BRAND_NAME, C, HEADER_H, MENU_BG, MENU_CLOSE_DELAY, MENU_OPEN_DELAY, MENU_SWITCH_DELAY } from '../lib/theme';
import { useBreakpoint } from '../lib/useBreakpoint';
import MegaMenu from './MegaMenu';
import { webHover } from '../lib/hoverProps';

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

export default function Header() {
  const { wide } = useBreakpoint();
  const router = useRouter();
  const pathname = usePathname();

  const [openKey, setOpenKey] = useState<string | null>(null); // mục menu đang mở (màn hình rộng)
  const [menu, setMenu] = useState(false); // menu mobile
  const [expanded, setExpanded] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null); // hẹn giờ ĐÓNG menu
  const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null); // hẹn giờ MỞ menu
  const openKeyRef = useRef<string | null>(null);
  
  openKeyRef.current = openKey;

  const cancel = useCallback(() => {
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
  }, []);
  const cancelOpen = useCallback(() => {
    if (openTimer.current) { clearTimeout(openTimer.current); openTimer.current = null; }
  }, []);

  // Chỉ mở / chuyển menu khi chuột DỪNG trên mục đủ lâu, để chuột lướt ngang qua không làm menu nháy
  const openMenu = useCallback((k: string) => {
    cancel();
    cancelOpen();
    if (openKeyRef.current === k) return; // đã mở đúng menu này rồi
    const delay = openKeyRef.current ? MENU_SWITCH_DELAY : MENU_OPEN_DELAY;
    openTimer.current = setTimeout(() => { openTimer.current = null; setOpenKey(k); }, delay);
  }, [cancel, cancelOpen]);

  const closeNow = useCallback(() => { cancel(); cancelOpen(); setOpenKey(null); }, [cancel, cancelOpen]);

  // Đóng trễ một chút để chuột kịp di từ mục menu xuống ô thả mà không bị tắt
  const closeLater = useCallback(() => {
    cancel();
    cancelOpen(); // chuột rời đi trước khi hết độ trễ mở → huỷ lệnh mở
    timer.current = setTimeout(() => setOpenKey(null), MENU_CLOSE_DELAY);
  }, [cancel, cancelOpen]);

  useEffect(() => () => { cancel(); cancelOpen(); }, [cancel, cancelOpen]);
  useEffect(() => { closeNow(); setMenu(false); }, [pathname, closeNow]);

  const active = MENU.find((m) => m.key === openKey && m.columns);

  if (wide) {
    return (
      <View style={[s.header, { height: HEADER_H, paddingHorizontal: 48 }]}>
        <Logo />
        <View style={s.navRow}>
          {MENU.map((m, i) => {
            const isOpen = openKey === m.key && !!m.columns;
            return (
              <React.Fragment key={m.key}>
                {i > 0 ? <View style={s.sep} /> : null}
                <View {...webHover(() => (m.columns ? openMenu(m.key) : closeNow()), closeLater)}>
                  <Pressable
                    accessibilityRole="link"
                    onPress={() => {
                      // Web: bấm = đi tới trang. Cảm ứng (không có hover): bấm lần đầu = mở/đóng menu
                      if (m.columns && Platform.OS !== 'web') setOpenKey(isOpen ? null : m.key);
                      else { closeNow(); router.push(m.href as never); }
                    }}
                    style={s.navWrap}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Text style={[s.navText, isOpen && { color: C.orange }]}>{m.label.toUpperCase()}</Text>
                      {m.columns ? (
                        <Ionicons name={isOpen ? 'chevron-up' : 'chevron-down'} size={18} color={isOpen ? C.orange : C.black} style={{ marginLeft: 6, marginTop: 4 }} />
                      ) : null}
                    </View>
                    {isOpen ? <View style={s.pointer} /> : null}
                  </Pressable>
                </View>
              </React.Fragment>
            );
          })}
          <View style={s.sep} />
          <Link href="/products?status=pre_order" style={s.discover}>
            DISCOVER{'\n'}YOU
          </Link>
        </View>
        <Search />
        {active ? <MegaMenu item={active} onEnter={() => openMenu(active.key)} onLeave={closeLater} onNavigate={closeNow} /> : null}
      </View>
    );
  }

  // ---------- Mobile ----------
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
          {MENU.map((m) => (
            <View key={m.key}>
              <View style={s.mobileItem}>
                <Link href={m.href as never} style={s.mobileText} onPress={() => setMenu(false)}>
                  {m.label.toUpperCase()}
                </Link>
                {m.columns ? (
                  <Pressable onPress={() => setExpanded(expanded === m.key ? null : m.key)} hitSlop={10}>
                    <Ionicons name={expanded === m.key ? 'chevron-up' : 'chevron-down'} size={20} />
                  </Pressable>
                ) : null}
              </View>
              {expanded === m.key
                ? m.columns?.map((col) => (
                    <View key={col.title} style={{ paddingLeft: 14, paddingVertical: 6 }}>
                      <Text style={s.mobileColTitle}>{col.title}</Text>
                      {col.sections.map((sec, si) => (
                        <View key={si}>
                          {sec.title ? <Text style={[s.mobileSub, { fontWeight: '800' }]}>{sec.title}</Text> : null}
                          {sec.links.map((l) => (
                            <Link key={l.label} href={l.href as never} style={[s.mobileSub, l.bold && { fontWeight: '800' }]} onPress={() => setMenu(false)}>
                              {l.label}
                            </Link>
                          ))}
                        </View>
                      ))}
                    </View>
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
  navWrap: { height: HEADER_H, paddingHorizontal: 18, justifyContent: 'center', alignItems: 'center' },
  navText: { fontSize: 22, fontWeight: '800', color: C.black },
  sep: { width: 1, height: 28, backgroundColor: '#ddd' },
  discover: { fontSize: 20, fontWeight: '900', lineHeight: 22, color: C.black, paddingHorizontal: 18, letterSpacing: 1 },
  // Tam giác nhỏ trỏ từ ô menu lên mục đang mở
  pointer: {
    position: 'absolute', bottom: 0, left: '50%', marginLeft: -9, width: 0, height: 0,
    borderLeftWidth: 9, borderRightWidth: 9, borderBottomWidth: 9,
    borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: MENU_BG,
  },
  search: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: C.border, paddingHorizontal: 12, width: 350, height: 50, gap: 8, backgroundColor: C.white },
  searchInput: { flex: 1, fontSize: 14, color: C.text, height: '100%' as unknown as number },
  mobileRow: { width: '100%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, height: 60 },
  mobilePanel: { width: '100%', paddingHorizontal: 16, paddingBottom: 12, gap: 4 },
  mobileItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#eee' },
  mobileText: { fontSize: 18, fontWeight: '800', color: C.black },
  mobileColTitle: { fontSize: 13, fontWeight: '800', color: C.orange, textTransform: 'uppercase', marginTop: 6 },
  mobileSub: { paddingVertical: 7, paddingLeft: 8, fontSize: 15, color: '#333' },
});
