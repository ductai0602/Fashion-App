import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Select from '../components/Select';
import StoreMap from '../components/StoreMap';
import { Container, Empty, Loading, Page } from '../components/ui';
import { C } from '../lib/theme';
import { useBreakpoint } from '../lib/useBreakpoint';
import { listStores } from '../services/storeService';
import { Store } from '../types';

const uniq = (a: string[]) => Array.from(new Set(a)).sort((x, y) => x.localeCompare(y, 'vi'));
const MAP_H_WIDE = 560;
const MAP_H_NARROW = 340;

export default function Stores() {
  const { wide } = useBreakpoint();
  const [stores, setStores] = useState<Store[] | null>(null);
  const [err, setErr] = useState('');
  const [province, setProvince] = useState('');
  const [district, setDistrict] = useState('');
  const [type, setType] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const listRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const ys = useRef<Record<string, number>>({});

  useEffect(() => {
    listStores().then(setStores).catch((e: Error) => { setErr(e.message); setStores([]); });
  }, []);

  const all = useMemo(() => stores ?? [], [stores]);
  const provinces = useMemo(() => uniq(all.map((s) => s.province)), [all]);
  const districts = useMemo(() => uniq(all.filter((s) => !province || s.province === province).map((s) => s.district)), [all, province]);
  const types = useMemo(() => uniq(all.map((s) => s.store_type)), [all]);
  const filtered = useMemo(
    () => all.filter((s) => (!province || s.province === province) && (!district || s.district === district) && (!type || s.store_type === type)),
    [all, province, district, type],
  );

  // Nếu cửa hàng đang chọn bị lọc mất thì bỏ chọn
  useEffect(() => {
    if (selectedId && !filtered.some((s) => s.id === selectedId)) setSelectedId(null);
  }, [filtered, selectedId]);

  const select = useCallback((id: string) => {
    setSelectedId(id);
    const y = ys.current[id];
    if (y != null) listRef.current?.scrollTo({ y: Math.max(0, y - 8), animated: true });
  }, []);

  const directions = (st: Store) => Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${st.lat},${st.lng}`);

  const items = filtered.map((st) => {
    const active = st.id === selectedId;
    return (
      <Pressable key={st.id} onPress={() => select(st.id)} onLayout={(e) => { ys.current[st.id] = e.nativeEvent.layout.y; }} style={s.item}>
        <Text style={[s.name, active && { color: C.orange }]}>{st.name.toUpperCase()}</Text>
        <Text style={s.line}>{st.address}</Text>
        {st.phone ? <Text style={s.line}>{st.phone}</Text> : null}
        {st.hours ? <Text style={s.line}>{st.hours}</Text> : null}
        <Text style={s.type}>{st.store_type}</Text>
        <Pressable onPress={() => directions(st)} hitSlop={8}><Text style={s.dir}>Chỉ đường ›</Text></Pressable>
      </Pressable>
    );
  });

  const listBody = stores === null ? <Loading /> : items.length === 0 ? <Empty text="Không có cửa hàng phù hợp." /> : items;
  const mapEl = <StoreMap stores={filtered} selectedId={selectedId} onSelect={select} height={wide ? MAP_H_WIDE : MAP_H_NARROW} />;

  return (
    <Page>
      <Container style={{ marginTop: 32 }}>
        <Text style={[s.title, { fontSize: wide ? 34 : 24 }]}>HỆ THỐNG CỬA HÀNG CHÍNH THỨC</Text>

        {/* Thanh lọc */}
        <View style={[s.filters, { flexDirection: wide ? 'row' : 'column' }]}>
          <Select placeholder="Tỉnh / Thành phố" value={province} options={provinces} onChange={(v) => { setProvince(v); setDistrict(''); }} />
          <Select placeholder="Quận / Huyện" value={district} options={districts} onChange={setDistrict} />
          <Select placeholder="Loại cửa hàng" value={type} options={types} onChange={setType} />
        </View>
        {err ? <Text style={{ color: C.red, marginTop: 8 }}>Lỗi tải cửa hàng: {err}</Text> : null}

        {/* Danh sách + bản đồ */}
        {wide ? (
          <View style={{ flexDirection: 'row', height: MAP_H_WIDE }}>
            <View style={s.listPanel}>
              <Text style={s.listTitle}>DANH SÁCH CỬA HÀNG ({filtered.length})</Text>
              <ScrollView ref={listRef} style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 16 }}>{listBody}</ScrollView>
            </View>
            <View style={{ flex: 1 }}>{mapEl}</View>
          </View>
        ) : (
          <View>
            {mapEl}
            <View style={s.listPanelNarrow}>
              <Text style={s.listTitle}>DANH SÁCH CỬA HÀNG ({filtered.length})</Text>
              {listBody}
            </View>
          </View>
        )}
      </Container>
    </Page>
  );
}

const s = StyleSheet.create({
  title: { fontWeight: '800', textAlign: 'center', color: C.black, marginBottom: 28 },
  filters: { backgroundColor: '#3d3d3d', padding: 16, gap: 12, zIndex: 20, elevation: 20 },
  listPanel: { width: 340, backgroundColor: C.panel, paddingHorizontal: 24, paddingTop: 20 },
  listPanelNarrow: { backgroundColor: C.panel, paddingHorizontal: 16, paddingTop: 16 },
  listTitle: { fontSize: 22, fontWeight: '800', color: C.black, borderBottomWidth: 3, borderBottomColor: C.black, paddingBottom: 12, marginBottom: 8 },
  item: { paddingVertical: 18, borderBottomWidth: 1, borderStyle: 'dashed', borderBottomColor: '#bbb' },
  name: { fontSize: 18, fontWeight: '800', color: C.black, marginBottom: 6 },
  line: { fontSize: 15, color: '#666', marginBottom: 4 },
  type: { fontSize: 15, color: C.black, marginTop: 4 },
  dir: { color: C.orange, fontWeight: '700', marginTop: 8 },
});
