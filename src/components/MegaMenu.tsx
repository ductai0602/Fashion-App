import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MenuItem } from '../data/menu';
import { C, HEADER_H, MAX_W, MENU_BG } from '../lib/theme';
import { webHover } from '../lib/hoverProps';

type Props = {
  item: MenuItem;
  onEnter: () => void; // chuột đi vào ô menu → giữ menu mở
  onLeave: () => void; // chuột rời ô menu → đóng sau một lúc
  onNavigate: () => void; // bấm vào link → đóng menu
};

function MenuLinkText({ label, href, bold, onNavigate }: { label: string; href: string; bold?: boolean; onNavigate: () => void }) {
  const router = useRouter();
  const [hover, setHover] = useState(false);
  return (
    <Pressable
      accessibilityRole="link"
      onPress={() => {
        onNavigate();
        router.push(href as never);
      }}
      onHoverIn={() => setHover(true)}
      onHoverOut={() => setHover(false)}
      style={s.linkWrap}
    >
      <Text style={[s.link, bold && s.bold, hover && { color: C.orange }]}>{label}</Text>
    </Pressable>
  );
}

export default function MegaMenu({ item, onEnter, onLeave, onNavigate }: Props) {
  return (
    <View {...webHover(onEnter, onLeave)} style={s.panel}>
      <View style={s.inner}>
        {item.columns?.map((col) => (
          <View key={col.title} style={[s.col, { flex: col.flex ?? 1 }, col.divider && s.divider]}>
            <Text style={s.colTitle}>{col.title.toUpperCase()}</Text>
            {col.sections.map((sec, i) => (
              <View key={i} style={s.section}>
                {sec.title ? (
                  sec.titleHref ? (
                    <MenuLinkText label={sec.title} href={sec.titleHref} bold onNavigate={onNavigate} />
                  ) : (
                    <Text style={[s.link, s.bold, { paddingVertical: 4 }]}>{sec.title}</Text>
                  )
                ) : null}
                {sec.links.map((l) => (
                  <MenuLinkText key={l.label} label={l.label} href={l.href} bold={l.bold} onNavigate={onNavigate} />
                ))}
              </View>
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  panel: { position: 'absolute', top: HEADER_H, left: 0, right: 0, backgroundColor: MENU_BG, zIndex: 60, elevation: 60, paddingVertical: 40 },
  inner: { width: '100%', maxWidth: MAX_W, alignSelf: 'center', flexDirection: 'row', paddingHorizontal: 32 },
  col: { paddingRight: 32 },
  divider: { borderRightWidth: 1, borderRightColor: '#9a9a9a', borderStyle: 'dashed', marginRight: 32 },
  colTitle: { color: C.white, fontSize: 26, fontWeight: '800', marginBottom: 22 },
  section: { marginBottom: 26 },
  linkWrap: { paddingVertical: 4 },
  link: { color: '#e2e2e2', fontSize: 17 },
  bold: { color: C.white, fontWeight: '800' },
});
