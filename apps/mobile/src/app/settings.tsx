import React, { useState } from 'react';
import { ScrollView, Share, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { mobileRepo, requestPushAfterValue, useAppStore } from '@/store/useAppStore';
import { RADII, SPACING, TOUCH_TARGET_MIN } from '@cine-hub/ui';

export default function SettingsScreen() {
  const router = useRouter();
  const { user, tokens, theme, toggleTheme, refreshUserState } = useAppStore();
  const [quietHours, setQuietHours] = useState(true);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const handleToggleSafeMode = async (val: boolean) => {
    await mobileRepo.updatePreferences({ safeMode: val });
    await refreshUserState();
  };

  const handleExport = async () => {
    const json = await mobileRepo.exportUserData();
    try {
      await Share.share({ message: json.slice(0, 3000) });
    } catch {
      // Ignore cancel
    }
    setStatusMsg('Prepared your Cine Hub JSON data export.');
  };

  return (
    <ScrollView style={{ backgroundColor: tokens.bg }} contentContainerStyle={styles.scroll}>
      <Text style={[styles.title, { color: tokens.text }]}>Settings, Safety & Privacy</Text>

      <View style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.border, gap: 12 }]}>
        <View style={styles.rowBetween}>
          <Text style={{ color: tokens.text, fontWeight: '700' }}>Theatre Dark Mode</Text>
          <Switch value={theme === 'dark'} onValueChange={toggleTheme} />
        </View>
        <View style={styles.rowBetween}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: tokens.text, fontWeight: '700' }}>Parental Safe Mode</Text>
            <Text style={{ color: tokens.textMuted, fontSize: 11 }}>
              Auto-hides mild banter in addition to abuse
            </Text>
          </View>
          <Switch value={Boolean(user?.safeMode)} onValueChange={(v) => void handleToggleSafeMode(v)} />
        </View>
        <View style={styles.rowBetween}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: tokens.text, fontWeight: '700' }}>Quiet Hours (10 PM – 7 AM)</Text>
            <Text style={{ color: tokens.textMuted, fontSize: 11 }}>
              Only 1 gentle evening streak-at-risk reminder
            </Text>
          </View>
          <Switch value={quietHours} onValueChange={setQuietHours} />
        </View>
        <TouchableOpacity
          onPress={async () => {
            const p = await requestPushAfterValue();
            setStatusMsg(`Push notification status: ${p}`);
          }}
          style={[styles.btn, { backgroundColor: tokens.surfaceElevated }]}
        >
          <Text style={{ color: tokens.gold, fontWeight: '800', fontSize: 12 }}>
            Enable Release-Day & Streak Alerts
          </Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.border, gap: 8 }]}>
        <Text style={{ color: tokens.text, fontWeight: '800', fontSize: 14 }}>
          Terms, Privacy & Community Safety
        </Text>
        <Text style={{ color: tokens.textMuted, fontSize: 12, lineHeight: 18 }}>
          • City-level check-ins only (no GPS coordinates stored).{'\n'}
          • Zero piracy, camrips, or leaked links allowed.{'\n'}
          • Transparent Tanglish moderation (never silent shadow-bans).{'\n'}
          • Non-monetary badges & streaks with earned freezes (no gambling).
        </Text>
      </View>

      {statusMsg && <Text style={{ color: tokens.emerald, fontSize: 12 }}>{statusMsg}</Text>}

      <TouchableOpacity onPress={() => void handleExport()} style={[styles.btn, { backgroundColor: tokens.gold }]}>
        <Text style={{ color: '#000', fontWeight: '900' }}>Export My Diary & Data (JSON)</Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={async () => {
          await mobileRepo.deleteAccount();
          await refreshUserState();
          router.replace('/(tabs)');
        }}
        style={[styles.btn, { backgroundColor: 'rgba(239,68,68,0.18)', borderWidth: 1, borderColor: tokens.crimson }]}
      >
        <Text style={{ color: tokens.crimson, fontWeight: '800' }}>Delete Demo Account Data</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: SPACING.lg, gap: 14, paddingBottom: 40 },
  title: { fontSize: 22, fontWeight: '900' },
  card: { borderRadius: RADII.lg, borderWidth: 1, padding: 14 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  btn: { minHeight: TOUCH_TARGET_MIN, borderRadius: RADII.md, alignItems: 'center', justifyContent: 'center' },
});
