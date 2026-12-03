import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { FanClub, InviteRecord } from '@cine-hub/core';
import { mobileRepo, triggerHaptic, useAppStore } from '@/store/useAppStore';
import { RADII, SPACING, TOUCH_TARGET_MIN } from '@cine-hub/ui';

export default function FanClubsScreen() {
  const { tokens, refreshUserState } = useAppStore();
  const [clubs, setClubs] = useState<FanClub[]>([]);
  const [invites, setInvites] = useState<InviteRecord[]>([]);
  const [status, setStatus] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [c, inv] = await Promise.all([mobileRepo.listFanClubs(), mobileRepo.listInvites()]);
    setClubs(c);
    setInvites(inv);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleShareInvite = async (code: string) => {
    try {
      await Share.share({
        message: `Join my Tamil cinema squad on Cine Hub! Use invite code ${code} for Pongal badges & spoiler-free FDFS vibes.`,
      });
    } catch {
      // Ignore cancel
    }
  };

  return (
    <ScrollView style={{ backgroundColor: tokens.bg }} contentContainerStyle={styles.scroll}>
      <Text style={[styles.title, { color: tokens.text }]}>Fan Clubs & Pongal Leaderboard</Text>
      <Text style={{ color: tokens.textMuted, fontSize: 12 }}>
        Peace Mode allows friendly banter while auto-hiding personal abuse.
      </Text>

      {status && (
        <View style={[styles.card, { backgroundColor: 'rgba(16,185,129,0.16)', borderColor: tokens.emerald }]}>
          <Text style={{ color: tokens.emerald, fontSize: 12, fontWeight: '700' }}>{status}</Text>
        </View>
      )}

      {clubs.map((club, i) => (
        <View key={club.id} style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.border, gap: 8 }]}>
          <View style={styles.rowBetween}>
            <Text style={{ color: tokens.gold, fontWeight: '900', fontSize: 12 }}>
              #{i + 1} · {club.inviteCount} invites
            </Text>
            <TouchableOpacity
              onPress={() => void mobileRepo.toggleClubPeaceMode(club.id).then(load)}
              style={[styles.pill, { backgroundColor: club.peaceMode ? 'rgba(16,185,129,0.2)' : tokens.surfaceElevated }]}
            >
              <Text style={{ color: club.peaceMode ? tokens.emerald : tokens.textMuted, fontSize: 11, fontWeight: '700' }}>
                {club.peaceMode ? '🕊️ Peace Mode ON' : 'Peace Mode OFF'}
              </Text>
            </TouchableOpacity>
          </View>
          <Text style={{ color: tokens.text, fontWeight: '900', fontSize: 16 }}>
            {club.name} ({club.tamilName})
          </Text>
          <Text style={{ color: tokens.textMuted, fontSize: 12 }}>{club.tagline}</Text>
          <TouchableOpacity
            onPress={async () => {
              await mobileRepo.joinFanClub(club.id);
              await triggerHaptic('success');
              await refreshUserState();
              setStatus(`Joined ${club.name}!`);
              await load();
            }}
            style={[styles.btn, { backgroundColor: tokens.gold }]}
          >
            <Text style={{ color: '#000', fontWeight: '900', fontSize: 13 }}>
              Join Club ({club.memberCount} members)
            </Text>
          </TouchableOpacity>
        </View>
      ))}

      <View style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.border, gap: 10 }]}>
        <Text style={{ color: tokens.text, fontWeight: '800', fontSize: 15 }}>Invite Friends</Text>
        <TouchableOpacity
          onPress={async () => {
            const created = await mobileRepo.createInvite(clubs[0]?.id);
            setStatus(`Invite code ${created.code} ready!`);
            await load();
          }}
          style={[styles.btn, { backgroundColor: tokens.gold }]}
        >
          <Text style={{ color: '#000', fontWeight: '900', fontSize: 13 }}>Generate Invite Link</Text>
        </TouchableOpacity>
        {invites.map((inv) => (
          <View key={inv.id} style={[styles.invRow, { backgroundColor: tokens.surfaceElevated }]}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: tokens.gold, fontWeight: '800', fontSize: 13 }}>{inv.code}</Text>
              <Text style={{ color: tokens.textMuted, fontSize: 11 }}>{inv.conversions} friends joined</Text>
            </View>
            <TouchableOpacity onPress={() => void handleShareInvite(inv.code)} style={[styles.pill, { backgroundColor: tokens.emerald }]}>
              <Text style={{ color: '#000', fontWeight: '800', fontSize: 11 }}>Share</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: SPACING.lg, gap: 12, paddingBottom: 40 },
  title: { fontSize: 22, fontWeight: '900' },
  card: { borderRadius: RADII.lg, borderWidth: 1, padding: 14 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pill: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: RADII.full },
  btn: { minHeight: TOUCH_TARGET_MIN, borderRadius: RADII.md, alignItems: 'center', justifyContent: 'center' },
  invRow: { flexDirection: 'row', alignItems: 'center', padding: 10, borderRadius: RADII.md },
});
