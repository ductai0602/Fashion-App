import { Image } from 'expo-image';
import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { C } from '../lib/theme';

type Props = { uri?: string; label?: string; style?: StyleProp<ViewStyle>; square?: boolean };

/** Ô ảnh nền xám như Ananas; nếu chưa có ảnh thì hiện chữ cái đầu của sản phẩm. */
export default function ProductImage({ uri, label, style, square = true }: Props) {
  return (
    <View style={[s.box, square && { aspectRatio: 1 }, style]}>
      {uri ? (
        <Image source={{ uri }} style={StyleSheet.absoluteFill} contentFit="contain" transition={150} />
      ) : (
        <Text style={s.ph}>{(label ?? '?').trim().charAt(0).toUpperCase()}</Text>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  box: { backgroundColor: C.tile, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  ph: { fontSize: 56, fontWeight: '900', color: '#c9c9c9' },
});
