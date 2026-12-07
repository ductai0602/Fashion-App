import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, PanResponder, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { HERO_FADE_MS, HERO_INTERVAL_MS, HERO_SLIDES, HeroSlide } from '../data/hero';
import { MAX_W } from '../lib/theme';
import { useBreakpoint } from '../lib/useBreakpoint';
import { Button } from './ui';

const NATIVE = Platform.OS !== 'web';

export default function HeroSlider({ slides = HERO_SLIDES }: { slides?: HeroSlide[] }) {
  const router = useRouter();
  const { width, wide } = useBreakpoint();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const indexRef = useRef(0);
  const opacities = useRef(slides.map((_, i) => new Animated.Value(i === 0 ? 1 : 0))).current;

  // Chuyển tới slide `to` (tự quay vòng), có hiệu ứng mờ dần
  const go = useCallback(
    (to: number) => {
      const n = ((to % slides.length) + slides.length) % slides.length;
      const from = indexRef.current;
      if (n === from) return;
      indexRef.current = n;
      setIndex(n);
      opacities.forEach((o, i) => {
        if (i !== from && i !== n) {
          o.stopAnimation();
          o.setValue(0);
        }
      });
      const cfg = { duration: HERO_FADE_MS, easing: Easing.inOut(Easing.quad), useNativeDriver: NATIVE };
      Animated.parallel([
        Animated.timing(opacities[from], { toValue: 0, ...cfg }),
        Animated.timing(opacities[n], { toValue: 1, ...cfg }),
      ]).start();
    },
    [slides.length, opacities],
  );

  // Tự chuyển ảnh sau mỗi HERO_INTERVAL_MS; bấm tay hoặc rê chuột vào thì đếm lại / tạm dừng
  useEffect(() => {
    if (paused || slides.length < 2) return;
    const t = setTimeout(() => go(indexRef.current + 1), HERO_INTERVAL_MS);
    return () => clearTimeout(t);
  }, [index, paused, go, slides.length]);

  // Vuốt ngang trên điện thoại để đổi ảnh
  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponderCapture: (_, g) => Math.abs(g.dx) > 20 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
        onPanResponderRelease: (_, g) => {
          if (g.dx < -40) go(indexRef.current + 1);
          else if (g.dx > 40) go(indexRef.current - 1);
        },
      }),
    [go],
  );

  const height = wide ? 520 : 360;
  const available = Math.min(width - (wide ? 128 : 48), 960);
  const titleSize = (t: string) => Math.round(Math.min(wide ? 150 : 84, available / (t.length * 0.78)));
  const cur = slides[index];

  return (
    <View style={{ height, overflow: 'hidden' }} {...pan.panHandlers}>
      <Pressable focusable={false} onHoverIn={() => setPaused(true)} onHoverOut={() => setPaused(false)} style={StyleSheet.absoluteFill}>
        {slides.map((sl, i) => (
          <Animated.View key={i} pointerEvents={i === index ? 'auto' : 'none'} style={[StyleSheet.absoluteFill, { opacity: opacities[i], backgroundColor: sl.bg }]}>
            {sl.image ? (
              <Image source={typeof sl.image === 'string' ? { uri: sl.image } : sl.image} style={StyleSheet.absoluteFill} contentFit="cover" />
            ) : null}
            {sl.overlay ? <View style={[StyleSheet.absoluteFill, { backgroundColor: `rgba(0,0,0,${sl.overlay})` }]} /> : null}
            <View style={s.inner}>
              {sl.kicker ? <Text style={[s.kicker, { color: sl.textColor }]}>{sl.kicker}</Text> : null}
              <Text style={[s.title, { color: sl.textColor, fontSize: titleSize(sl.title) }]}>{sl.title}</Text>
              {sl.subtitle ? <Text style={[s.sub, { color: sl.textColor }]}>{sl.subtitle}</Text> : null}
              {sl.cta ? (
                <Button label={sl.cta.label} onPress={() => router.push(sl.cta!.href as never)} style={{ alignSelf: 'flex-start', marginTop: 18 }} />
              ) : null}
            </View>
          </Animated.View>
        ))}

        {slides.length > 1 && wide ? (
          <>
            <Pressable onPress={() => go(index - 1)} style={[s.arrow, { left: 16 }]} accessibilityLabel="Ảnh trước">
              <Ionicons name="chevron-back" size={26} color="#fff" />
            </Pressable>
            <Pressable onPress={() => go(index + 1)} style={[s.arrow, { right: 70 }]} accessibilityLabel="Ảnh sau">
              <Ionicons name="chevron-forward" size={26} color="#fff" />
            </Pressable>
          </>
        ) : null}

        {slides.length > 1 ? (
          <View style={s.dots}>
            {slides.map((_, i) => (
              <Pressable key={i} onPress={() => go(i)} hitSlop={8} accessibilityLabel={`Ảnh ${i + 1}`}>
                <View style={[s.dot, { backgroundColor: cur.textColor }, i === index ? { width: 28, opacity: 1 } : { opacity: 0.35 }]} />
              </Pressable>
            ))}
          </View>
        ) : null}
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  inner: { flex: 1, justifyContent: 'center', width: '100%', maxWidth: MAX_W, alignSelf: 'center', paddingHorizontal: 32 },
  kicker: { fontSize: 22, fontWeight: '900', letterSpacing: 2 },
  title: { fontWeight: '900', letterSpacing: -3 },
  sub: { fontSize: 16, maxWidth: 460 },
  arrow: { position: 'absolute', top: '50%', marginTop: -22, width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center' },
  dots: { position: 'absolute', bottom: 16, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 8 },
  dot: { height: 6, width: 12, borderRadius: 3 },
});
