import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, NativeScrollEvent, NativeSyntheticEvent, Platform, Pressable, ScrollView, StyleProp, StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle } from 'react-native';
import { BACK_TO_TOP_AFTER, C, END_THRESHOLD, MAX_W } from '../lib/theme';
import { useBreakpoint } from '../lib/useBreakpoint';
import Footer from './Footer';

export function Container({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const { wide } = useBreakpoint();
  return (
    <View style={[{ width: '100%', maxWidth: MAX_W, alignSelf: 'center', paddingHorizontal: wide ? 32 : 16 }, style]}>
      {children}
    </View>
  );
}

/**
 * Khung trang có thanh cuộn + chân trang.
 * - Hiện nút "lên đầu trang" khi cuộn xuống.
 * - onEndReached: được gọi khi cuộn gần tới cuối (dùng để tải thêm sản phẩm).
 */
export function Page({ children, onEndReached }: { children: React.ReactNode; onEndReached?: () => void }) {
  const ref = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const endRef = useRef(onEndReached);
  endRef.current = onEndReached;
  const layoutH = useRef(0);
  const [showTop, setShowTop] = useState(false);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, layoutMeasurement, contentSize } = e.nativeEvent;
    setShowTop(contentOffset.y > BACK_TO_TOP_AFTER);
    if (contentOffset.y + layoutMeasurement.height >= contentSize.height - END_THRESHOLD) endRef.current?.();
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.white }}>
      <ScrollView
        ref={ref}
        style={{ flex: 1 }}
        contentContainerStyle={{ flexGrow: 1 }}
        scrollEventThrottle={64}
        onScroll={onScroll}
        onLayout={(e) => { layoutH.current = e.nativeEvent.layout.height; }}
        // Nếu nội dung còn ngắn hơn màn hình (không cuộn được) mà vẫn còn dữ liệu → tải tiếp
        onContentSizeChange={(_w, h) => { if (h - layoutH.current < END_THRESHOLD) endRef.current?.(); }}
      >
        <View style={{ flex: 1 }}>{children}</View>
        <Footer />
      </ScrollView>
      <BackToTop visible={showTop} onPress={() => ref.current?.scrollTo({ y: 0, animated: true })} />
    </View>
  );
}

function BackToTop({ visible, onPress }: { visible: boolean; onPress: () => void }) {
  const opacity = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(opacity, { toValue: visible ? 1 : 0, duration: 200, useNativeDriver: Platform.OS !== 'web' }).start();
  }, [visible, opacity]);
  return (
    <Animated.View pointerEvents={visible ? 'auto' : 'none'} style={[s.toTop, { opacity }]}>
      <Pressable onPress={onPress} accessibilityLabel="Lên đầu trang" style={s.toTopBtn}>
        <Ionicons name="chevron-up" size={26} color={C.white} />
      </Pressable>
    </Animated.View>
  );
}

type BtnProps = {
  label: string;
  onPress?: () => void;
  variant?: 'black' | 'orange' | 'dark' | 'outline';
  disabled?: boolean;
  loading?: boolean;
  small?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({ label, onPress, variant = 'black', disabled, loading, small, style }: BtnProps) {
  const bg = { black: C.black, orange: C.orange, dark: C.dark, outline: C.white }[variant];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        s.btn,
        small && s.btnSmall,
        { backgroundColor: bg, opacity: disabled ? 0.45 : pressed ? 0.85 : 1 },
        variant === 'outline' && { borderWidth: 1, borderColor: C.black },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'outline' ? C.black : C.white} />
      ) : (
        <Text style={[s.btnText, small && { fontSize: 13 }, variant === 'outline' && { color: C.black }]}>{label}</Text>
      )}
    </Pressable>
  );
}

export function SectionTitle({ children, action }: { children: string; action?: { label: string; onPress: () => void } }) {
  return (
    <View style={s.sectionRow}>
      <Text style={s.sectionTitle}>{children}</Text>
      {action ? (
        <Pressable onPress={action.onPress}>
          <Text style={s.sectionAction}>{action.label}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function Field({ label, ...props }: TextInputProps & { label?: string }) {
  return (
    <View style={{ marginBottom: 12 }}>
      {label ? <Text style={s.fieldLabel}>{label}</Text> : null}
      <TextInput placeholderTextColor="#999" {...props} style={[s.input, props.multiline && { minHeight: 80, textAlignVertical: 'top' }, props.style]} />
    </View>
  );
}

export function Dashed({ style }: { style?: StyleProp<ViewStyle> }) {
  return <View style={[{ borderTopWidth: 1, borderStyle: 'dashed', borderColor: '#bbb', marginVertical: 18 }, style]} />;
}

export function Loading() {
  return (
    <View style={{ padding: 48 }}>
      <ActivityIndicator size="large" color={C.orange} />
    </View>
  );
}

export function Empty({ text }: { text: string }) {
  return <Text style={{ padding: 32, textAlign: 'center', color: C.muted, fontSize: 16 }}>{text}</Text>;
}

const s = StyleSheet.create({
  toTop: { position: 'absolute', right: 20, bottom: 24, zIndex: 50, elevation: 50 },
  toTopBtn: { width: 48, height: 48, borderRadius: 24, backgroundColor: C.orange, alignItems: 'center', justifyContent: 'center' },
  btn: { paddingVertical: 18, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center' },
  btnSmall: { paddingVertical: 10, paddingHorizontal: 14 },
  btnText: { color: C.white, fontWeight: '800', fontSize: 18, letterSpacing: 0.3, textTransform: 'uppercase' },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', borderBottomWidth: 2, borderBottomColor: C.black, paddingBottom: 10, marginBottom: 20 },
  sectionTitle: { fontSize: 22, fontWeight: '800', color: C.black, textTransform: 'uppercase' },
  sectionAction: { fontSize: 14, fontWeight: '700', color: C.orange, textTransform: 'uppercase' },
  fieldLabel: { fontSize: 13, fontWeight: '800', textTransform: 'uppercase', marginBottom: 6, color: C.black },
  input: { borderWidth: 1, borderColor: C.border, backgroundColor: C.white, paddingHorizontal: 12, paddingVertical: 12, fontSize: 15, color: C.text },
});
