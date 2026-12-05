import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import FloatingCart from '../components/FloatingCart';
import Header from '../components/Header';
import PromoBar from '../components/PromoBar';
import TopBar from '../components/TopBar';
import { C } from '../lib/theme';
import { AuthProvider } from '../store/auth';
import { CartProvider } from '../store/cart';
import { FavoritesProvider } from '../store/favorites';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <CartProvider>
          <FavoritesProvider>
            <StatusBar style="light" />
            <View style={{ flex: 1, backgroundColor: C.white }}>
              <TopBar />
              <Header />
              <PromoBar />
              <View style={{ flex: 1 }}>
                <Stack screenOptions={{ headerShown: false, animation: 'none', contentStyle: { backgroundColor: C.white } }} />
                <FloatingCart />
              </View>
            </View>
          </FavoritesProvider>
        </CartProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
