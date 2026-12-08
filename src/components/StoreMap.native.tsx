import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { View } from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import { buildMapHtml, slimStores } from '../lib/mapHtml';
import { StoreMapProps } from './storeMapTypes';

/** iOS / Android: bản đồ chạy trong WebView. */
export default function StoreMap({ stores, selectedId, onSelect, height }: StoreMapProps) {
  const ref = useRef<React.ComponentRef<typeof WebView>>(null);
  const loaded = useRef(false);
  const html = useMemo(() => buildMapHtml(), []);

  const send = useCallback(() => {
    if (!loaded.current) return;
    const msg = JSON.stringify({ type: 'set', stores: slimStores(stores), selectedId });
    ref.current?.injectJavaScript(`handle(${msg});true;`);
  }, [stores, selectedId]);

  useEffect(() => { send(); }, [send]);

  const onMessage = (e: WebViewMessageEvent) => {
    try {
      const m = JSON.parse(e.nativeEvent.data);
      if (m.type === 'select') onSelect(m.id as string);
    } catch {}
  };

  return (
    <View style={{ height, width: '100%' }}>
      <WebView
        ref={ref}
        originWhitelist={['*']}
        source={{ html, baseUrl: 'https://localhost' }}
        javaScriptEnabled
        nestedScrollEnabled
        onLoadEnd={() => { loaded.current = true; send(); }}
        onMessage={onMessage}
      />
    </View>
  );
}
