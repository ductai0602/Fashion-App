import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { FREE_SHIP_FROM, SHIPPING_FEE } from '../lib/theme';
import { validatePromo } from '../services/orderService';
import { CartItem } from '../types';

const KEY = 'cart_v1';

type Promo = { code: string; percent: number } | null;

type Ctx = {
  items: CartItem[];
  count: number;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  promo: Promo;
  lastAdded: number;
  add: (item: Omit<CartItem, 'key'>) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  applyPromo: (code: string) => Promise<boolean>;
  clearPromo: () => void;
};

const CartCtx = createContext<Ctx | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [promo, setPromo] = useState<Promo>(null);
  const [ready, setReady] = useState(false);
  const [lastAdded, setLastAdded] = useState(0);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setItems(JSON.parse(raw) as CartItem[]);
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(KEY, JSON.stringify(items)).catch(() => {});
  }, [items, ready]);

  const add = useCallback((item: Omit<CartItem, 'key'>) => {
    const key = `${item.productId}|${item.size}|${item.color}`;
    setItems((prev) => {
      const found = prev.find((i) => i.key === key);
      if (found) return prev.map((i) => (i.key === key ? { ...i, qty: Math.min(99, i.qty + item.qty) } : i));
      return [...prev, { ...item, key }];
    });
    setLastAdded(Date.now());
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setItems((prev) =>
      qty <= 0 ? prev.filter((i) => i.key !== key) : prev.map((i) => (i.key === key ? { ...i, qty: Math.min(99, qty) } : i)),
    );
  }, []);

  const remove = useCallback((key: string) => setItems((prev) => prev.filter((i) => i.key !== key)), []);
  const clear = useCallback(() => {
    setItems([]);
    setPromo(null);
  }, []);

  const subtotal = useMemo(() => items.reduce((s, i) => s + i.price * i.qty, 0), [items]);
  const count = useMemo(() => items.reduce((s, i) => s + i.qty, 0), [items]);

  const applyPromo = useCallback(
    async (code: string) => {
      const percent = await validatePromo(code, subtotal);
      if (percent > 0) {
        setPromo({ code: code.trim().toUpperCase(), percent });
        return true;
      }
      setPromo(null);
      return false;
    },
    [subtotal],
  );
  const clearPromo = useCallback(() => setPromo(null), []);

  const discount = promo ? Math.floor((subtotal * promo.percent) / 100) : 0;
  const shipping = subtotal === 0 || subtotal - discount >= FREE_SHIP_FROM ? 0 : SHIPPING_FEE;
  const total = subtotal - discount + shipping;

  const value = useMemo(
    () => ({ items, count, subtotal, discount, shipping, total, promo, lastAdded, add, setQty, remove, clear, applyPromo, clearPromo }),
    [items, count, subtotal, discount, shipping, total, promo, lastAdded, add, setQty, remove, clear, applyPromo, clearPromo],
  );
  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error('useCart must be used inside CartProvider');
  return c;
}
