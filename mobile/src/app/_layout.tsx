import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '@/context/AuthContext';
import { StoreProvider } from '@/context/StoreContext';
import { colors } from '@/theme';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StoreProvider>
          <StatusBar style="dark" />
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: colors.background },
              headerShadowVisible: false,
              headerTintColor: colors.text,
              contentStyle: { backgroundColor: colors.background },
            }}
          >
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen
              name="product/[id]"
              options={{
                title: '',
                headerTransparent: false,
                headerBackTitle: 'Back',
              }}
            />
            <Stack.Screen
              name="checkout"
              options={{
                title: 'Checkout',
                headerTransparent: false,
                headerBackTitle: 'Bag',
              }}
            />
          </Stack>
        </StoreProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
