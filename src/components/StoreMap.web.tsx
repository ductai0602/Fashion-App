import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { View } from 'react-native';
import { buildMapHtml, slimStores } from '../lib/mapHtml';
import { StoreMapProps } from './storeMapTypes';

/** Web: bản đồ chạy trong <iframe srcDoc>. */
export default function StoreMap({ stores, selectedId, onSelect, height }: StoreMapProps) {
  const frame = useRef<HTMLIFrameElement | null>(null);
  const loaded = useRef(false);
  const html = useMemo(() => buildMapHtml(), []);

  const send = useCallback(() => {
    if (!loaded.current) return;
    frame.current?.contentWindow?.postMessage(JSON.stringify({ type: 'set', stores: slimStores(stores), selectedId }), '*');
  }, [stores, selectedId]);

  useEffect(() => { send(); }, [send]);

  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow) return;
      try {
        const m = JSON.parse(e.data as string);
        if (m.type === 'select') onSelect(m.id as string);
      } catch {}
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, [onSelect]);

  return (
    <View style={{ height, width: '100%' }}>
      {React.createElement('iframe', {
        ref: frame,
        srcDoc: html,
        title: 'Bản đồ cửa hàng',
        onLoad: () => { loaded.current = true; send(); },
        style: { border: 0, width: '100%', height: '100%' },
      })}
    </View>
  );
}
