import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  NotoSansTamil_400Regular,
  NotoSansTamil_600SemiBold,
  NotoSansTamil_700Bold,
  useFonts,
} from '@expo-google-fonts/noto-sans-tamil';
import { useAppStore } from '@/store/useAppStore';

const queryClient = new QueryClient();

export default function RootLayout() {
  const { init, initialized, tokens, theme } = useAppStore();
  const [fontsLoaded] = useFonts({
    NotoSansTamil_400Regular,
    NotoSansTamil_600SemiBold,
    NotoSansTamil_700Bold,
  });

  useEffect(() => {
    void init();
  }, [init]);

  if (!initialized || !fontsLoaded) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: tokens.bg,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ActivityIndicator size="large" color={tokens.gold} />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: tokens.bg }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: tokens.surface },
              headerTintColor: tokens.text,
              contentStyle: { backgroundColor: tokens.bg },
              headerShadowVisible: false,
            }}
          >
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="onboarding" options={{ title: 'Welcome to Kollywood', presentation: 'modal' }} />
            <Stack.Screen name="movie/[id]" options={{ title: 'Film Details' }} />
            <Stack.Screen name="live/[id]" options={{ title: 'FDFS Live Hub' }} />
            <Stack.Screen name="games/[slug]" options={{ title: 'Kollywood Arcade' }} />
            <Stack.Screen name="clubs/index" options={{ title: 'Fan Clubs & Invites' }} />
            <Stack.Screen name="wrapped" options={{ title: 'Cine Wrapped 2026' }} />
            <Stack.Screen name="settings" options={{ title: 'Settings & Safety' }} />
          </Stack>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
