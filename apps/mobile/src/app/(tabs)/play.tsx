import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { computeLevelFromXp, type Quest, type User, type UserQuestProgress } from '@cine-hub/core';
import { mobileRepo, triggerHaptic, useAppStore } from '@/store/useAppStore';
import { RADII, SPACING, TOUCH_TARGET_MIN } from '@cine-hub/ui';

const GAMES = [
  { slug: 'connections', title: 'Kollywood Connections', subtitle: 'Group 16 Tamil cinema clues into 4 themes', emoji: '🧩', xp: '+90 XP' },
  { slug: 'higher_lower', title: 'Higher or Lower', subtitle: 'Predict rating & runtime streaks across films', emoji: '📊', xp: '+80 XP' },
  { slug: 'cine_dle', title: 'Daily Cine-dle', subtitle: 'Guess the Tamil film in 6 clues', emoji: '🟩', xp: '+80 XP' },
  { slug: 'emoji_decoder', title: 'Emoji Decoder', subtitle: 'Decode emoji combos + Tamil hints', emoji: '🎭', xp: '+55 XP' },
  { slug: 'plot_3_lines', title: 'Plot in 3 Lines', subtitle: 'Spoiler-free clues; fewer lines = more XP', emoji: '📜', xp: '+90 XP' },
  { slug: 'cast_connect', title: 'Cast Connect (6°)', subtitle: 'Link two stars via shared Tamil films', emoji: '🔗', xp: '+70 XP' },
  { slug: 'frame_by_frame', title: 'Frame-by-Frame', subtitle: 'Sharpen placeholder art step by step', emoji: '🎞️', xp: '+65 XP' },
  { slug: 'dialogue_hint', title: 'Scene & Line Hint', subtitle: 'Legally safe iconic scene trivia', emoji: '🎙️', xp: '+50 XP' },
  { slug: 'timeline_sort', title: 'Timeline Sort', subtitle: 'Order classics by release year', emoji: '⏳', xp: '+80 XP' },
  { slug: 'duel', title: 'Head-to-Head Duel', subtitle: 'Best of 5 speed quiz vs rival fan', emoji: '⚡', xp: '+120 XP' },
  { slug: 'prediction_league', title: 'Verdict League', subtitle: 'Predict Blockbuster/Hit & 1st weekend', emoji: '📈', xp: '+100 XP' },
  { slug: 'fdfs_bingo', title: 'FDFS Bingo', subtitle: 'Mark intro, interval & climax moments live', emoji: '🎟️', xp: '+60 XP' },
] as const;

export default function PlayTabScreen() {
  const router = useRouter();
  const { user, tokens, t, dataRevision, refreshUserState } = useAppStore();
  const [quests, setQuests] = useState<Quest[]>([]);
  const [progress, setProgress] = useState<UserQuestProgress[]>([]);
  const [leaderboard, setLeaderboard] = useState<User[]>([]);

  useEffect(() => {
    let active = true;
    async function load() {
      const [q, lb, qp] = await Promise.all([
        mobileRepo.listQuests(),
        mobileRepo.listGameLeaderboard(),
        user ? mobileRepo.listUserQuestProgress(user.id) : Promise.resolve([]),
      ]);
      if (!active) return;
      setQuests(q.filter((item) => item.cadence !== 'seasonal').slice(0, 8));
      setLeaderboard(lb.slice(0, 6));
      setProgress(qp);
    }
    void load();
    return () => {
      active = false;
    };
  }, [user, dataRevision]);

  const lvl = computeLevelFromXp(user?.xp ?? 0);

  const handleClaim = async (questId: string) => {
    await triggerHaptic('success');
    await mobileRepo.claimQuestReward(questId);
    await refreshUserState();
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: tokens.bg }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.heading, { color: tokens.text }]}>{t.play.title}</Text>

        {/* Streak & Level Hero */}
        <View style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.gold }]}>
          <View style={styles.rowBetween}>
            <View>
              <Text style={{ color: tokens.gold, fontSize: 12, fontWeight: '800' }}>
                LEVEL {lvl.level} · {lvl.title.toUpperCase()}
              </Text>
              <Text style={{ color: tokens.text, fontSize: 20, fontWeight: '900', marginTop: 2 }}>
                {user?.xp ?? 0} XP
              </Text>
            </View>
            <View style={[styles.streakPill, { backgroundColor: tokens.goldSoft }]}>
              <Text style={{ color: tokens.gold, fontWeight: '900', fontSize: 14 }}>
                🔥 {user?.streakDays ?? 0} {t.play.streakLabel}
              </Text>
              <Text style={{ color: tokens.textMuted, fontSize: 10 }}>
                ❄️ {user?.streakFreezes ?? 0} Freeze earned
              </Text>
            </View>
          </View>
          <View style={styles.xpBarBg}>
            <View style={[styles.xpBarFill, { width: `${lvl.progressPct}%`, backgroundColor: tokens.gold }]} />
          </View>
        </View>

        {/* Games Grid */}
        <View style={styles.grid}>
          {GAMES.map((g) => (
            <TouchableOpacity
              key={g.slug}
              onPress={() => router.push(`/games/${g.slug}`)}
              style={[styles.gameCard, { backgroundColor: tokens.surface, borderColor: tokens.border }]}
            >
              <View style={styles.rowBetween}>
                <Text style={{ fontSize: 24 }}>{g.emoji}</Text>
                <Text style={{ color: tokens.gold, fontSize: 10, fontWeight: '800' }}>{g.xp}</Text>
              </View>
              <Text style={{ color: tokens.text, fontSize: 14, fontWeight: '800', marginTop: 6 }}>
                {g.title}
              </Text>
              <Text style={{ color: tokens.textMuted, fontSize: 11, marginTop: 2 }} numberOfLines={2}>
                {g.subtitle}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Quests */}
        <View style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.border, gap: 10 }]}>
          <Text style={[styles.sectionTitle, { color: tokens.text }]}>Daily & Weekly Quests</Text>
          {quests.map((q) => {
            const p = progress.find((item) => item.questId === q.id);
            const canClaim = Boolean(p?.completed && !p?.claimed);
            return (
              <View key={q.id} style={[styles.questRow, { backgroundColor: tokens.surfaceElevated }]}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: tokens.text, fontSize: 13, fontWeight: '700' }}>
                    {q.title}
                  </Text>
                  <Text style={{ color: tokens.textMuted, fontSize: 11 }}>
                    {q.cadence.toUpperCase()} · {p?.progress ?? 0}/{q.targetCount} · +{q.xpReward} XP
                  </Text>
                </View>
                {canClaim ? (
                  <TouchableOpacity
                    onPress={() => void handleClaim(q.id)}
                    style={[styles.claimBtn, { backgroundColor: tokens.emerald }]}
                  >
                    <Text style={{ color: '#000', fontSize: 11, fontWeight: '900' }}>Claim Chest</Text>
                  </TouchableOpacity>
                ) : (
                  <Text style={{ color: p?.claimed ? tokens.emerald : tokens.textMuted, fontSize: 11, fontWeight: '700' }}>
                    {p?.claimed ? 'Claimed ✓' : `${p?.progress ?? 0}/${q.targetCount}`}
                  </Text>
                )}
              </View>
            );
          })}
        </View>

        {/* Leaderboard */}
        <View style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.border, gap: 8 }]}>
          <Text style={[styles.sectionTitle, { color: tokens.text }]}>{t.play.leaderboards}</Text>
          {leaderboard.map((u, idx) => (
            <View key={u.id} style={[styles.lbRow, { backgroundColor: tokens.surfaceElevated }]}>
              <Text style={{ color: tokens.gold, fontWeight: '900', width: 24 }}>#{idx + 1}</Text>
              <View style={{ flex: 1 }}>
                <Text style={{ color: tokens.text, fontWeight: '700', fontSize: 13 }}>{u.displayName}</Text>
                <Text style={{ color: tokens.textMuted, fontSize: 11 }}>
                  @{u.handle} · {u.levelTitle}
                </Text>
              </View>
              <Text style={{ color: tokens.gold, fontWeight: '800', fontSize: 12 }}>{u.xp} XP</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: SPACING.lg, gap: 16, paddingBottom: 40 },
  heading: { fontSize: 22, fontWeight: '900' },
  card: { borderRadius: RADII.lg, borderWidth: 1, padding: 14 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  streakPill: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: RADII.md, alignItems: 'flex-end' },
  xpBarBg: { height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.1)', marginTop: 12, overflow: 'hidden' },
  xpBarFill: { height: '100%', borderRadius: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  gameCard: { width: '48%', borderRadius: RADII.lg, borderWidth: 1, padding: 12 },
  sectionTitle: { fontSize: 15, fontWeight: '800' },
  questRow: { flexDirection: 'row', alignItems: 'center', padding: 10, borderRadius: RADII.md, gap: 10 },
  claimBtn: { paddingHorizontal: 10, minHeight: 34, borderRadius: RADII.full, justifyContent: 'center' },
  lbRow: { flexDirection: 'row', alignItems: 'center', padding: 10, borderRadius: RADII.md, minHeight: TOUCH_TARGET_MIN },
});
