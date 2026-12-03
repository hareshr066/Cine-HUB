import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '@/store/useAppStore';

function iconColor(c: unknown, fallback: string): string {
  return typeof c === 'string' ? c : fallback;
}

export default function TabsLayout() {
  const { tokens, t } = useAppStore();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: tokens.gold,
        tabBarInactiveTintColor: tokens.textMuted,
        tabBarStyle: {
          backgroundColor: tokens.tabBarBg,
          borderTopColor: tokens.border,
          height: 64,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t.tabs.home,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" size={size} color={iconColor(color, tokens.textMuted)} />
          ),
        }}
      />
      <Tabs.Screen
        name="discover"
        options={{
          title: t.tabs.discover,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="compass" size={size} color={iconColor(color, tokens.textMuted)} />
          ),
        }}
      />
      <Tabs.Screen
        name="log"
        options={{
          title: t.tabs.log,
          tabBarIcon: ({ focused }) => (
            <View
              style={[
                styles.centerPlus,
                {
                  backgroundColor: tokens.gold,
                  borderColor: focused ? '#FFFFFF' : 'transparent',
                },
              ]}
            >
              <Ionicons name="add" size={24} color="#000000" />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="play"
        options={{
          title: t.tabs.play,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="game-controller" size={size} color={iconColor(color, tokens.textMuted)} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t.tabs.profile,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" size={size} color={iconColor(color, tokens.textMuted)} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  centerPlus: {
    width: 44,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
});
