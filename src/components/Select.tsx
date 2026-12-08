import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { C } from '../lib/theme';

type Props = { placeholder: string; value: string; options: string[]; onChange: (v: string) => void; disabled?: boolean };

/** Ô chọn thả xuống dùng được trên cả web và mobile. Chọn "Tất cả" để bỏ lọc. */
export default function Select({ placeholder, value, options, onChange, disabled }: Props) {
  const [open, setOpen] = useState(false);
  const pick = (v: string) => { onChange(v); setOpen(false); };
  return (
    <View style={{ flex: 1, minWidth: 150, zIndex: open ? 100 : 1, elevation: open ? 100 : 0 }}>
      <Pressable disabled={disabled} onPress={() => setOpen((o) => !o)} style={[s.box, disabled && { opacity: 0.5 }]}>
        <Text style={[s.text, !value && { color: '#888' }]} numberOfLines={1}>{value || placeholder}</Text>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={C.black} />
      </Pressable>
      {open ? (
        <View style={s.menu}>
          <ScrollView style={{ maxHeight: 240 }} nestedScrollEnabled>
            <Pressable onPress={() => pick('')} style={s.item}><Text style={[s.itemText, { color: C.muted }]}>Tất cả</Text></Pressable>
            {options.map((o) => (
              <Pressable key={o} onPress={() => pick(o)} style={[s.item, o === value && { backgroundColor: '#f3f3f3' }]}>
                <Text style={s.itemText}>{o}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  box: { height: 56, backgroundColor: C.white, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  text: { flex: 1, fontSize: 16, color: C.text },
  menu: { position: 'absolute', top: 58, left: 0, right: 0, backgroundColor: C.white, borderWidth: 1, borderColor: C.border, zIndex: 100, elevation: 100 },
  item: { paddingHorizontal: 14, paddingVertical: 12 },
  itemText: { fontSize: 15, color: C.text },
});
