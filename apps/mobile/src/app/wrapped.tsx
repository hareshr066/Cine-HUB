import React, { useEffect, useState } from 'react';
import { ScrollView, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { CineWrappedSummary } from '@cine-hub/core';
import { mobileRepo, useAppStore } from '@/store/useAppStore';
import { RADII, SPACING, TOUCH_TARGET_MIN } from '@cine-hub/ui';

export default function CineWrappedScreen() {
  const { user, tokens } = useAppStore();
  const [wrapped, setWrapped] = useState<CineWrappedSummary | null>(null);
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    if (!user) return;
    void mobileRepo.getCineWrapped(user.id, 2026).then(setWrapped);
  }, [user]);

  if (!wrapped) {
    return (
      <View style={[styles.center, { backgroundColor: tokens.bg }]}>
        <Text style={{ color: tokens.textMuted }}>Preparing your Cine Wrapped...</Text>
      </View>
    );
  }

  const slides = [
    {
      kicker: 'CINE WRAPPED 2026',
      big: `${wrapped.totalWatched} Films`,
      sub: `${wrapped.hoursWatched} hours of Tamil cinema tracked · Avg ${wrapped.averageRating}★`,
    },
    {
      kicker: 'YOUR TOP CREATORS',
      big: wrapped.topDirector,
      sub: `Top Star: ${wrapped.topActor} · Top Music: ${wrapped.topMusicDirector}`,
    },
    {
      kicker: 'HOW YOU WATCHED',
      big: `${wrapped.theatreCount} Theatre · ${wrapped.ottCount} OTT`,
      sub: `Rewatches: ${wrapped.rewatchCount} (${wrapped.rewatchRatioPct}%) · Longest Streak: ${wrapped.longestStreak} days`,
    },
    {
      kicker: 'YOUR CINEMA PERSONA',
      big: wrapped.personaTitle,
      sub: `Decades explored: ${wrapped.decadesExplored.join(', ') || '2020s'}`,
    },
  ];

  const curr = slides[slideIdx % slides.length];

  return (
    <ScrollView style={{ backgroundColor: tokens.bg }} contentContainerStyle={styles.scroll}>
      <View style={[styles.storyCard, { backgroundColor: tokens.surface, borderColor: tokens.gold }]}>
        <Text style={{ color: tokens.gold, fontWeight: '900', fontSize: 12, letterSpacing: 1 }}>
          {curr.kicker} ({slideIdx + 1}/{slides.length})
        </Text>
        <Text style={{ color: tokens.text, fontWeight: '900', fontSize: 30, marginTop: 14 }}>
          {curr.big}
        </Text>
        <Text style={{ color: tokens.textMuted, fontSize: 14, marginTop: 10, lineHeight: 21 }}>
          {curr.sub}
        </Text>

        <View style={{ flexDirection: 'row', gap: 10, marginTop: 22 }}>
          <TouchableOpacity
            onPress={() => setSlideIdx((s) => (s + 1) % slides.length)}
            style={[styles.btn, { backgroundColor: tokens.gold, flex: 1 }]}
          >
            <Text style={{ color: '#000', fontWeight: '900' }}>Next Story Slide →</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() =>
              void Share.share({
                message: `🎬 My 2026 Cine Wrapped: ${wrapped.totalWatched} Tamil films watched (${wrapped.hoursWatched}h), Top Director: ${wrapped.topDirector}, Persona: ${wrapped.personaTitle}! #CineHub`,
              })
            }
            style={[styles.btn, { backgroundColor: tokens.surfaceElevated, paddingHorizontal: 16 }]}
          >
            <Text style={{ color: tokens.gold, fontWeight: '800' }}>Share</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Taste Fingerprint */}
      <View style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.border, gap: 10 }]}>
        <Text style={{ color: tokens.text, fontWeight: '800', fontSize: 15 }}>Taste Fingerprint</Text>
        {wrapped.tasteFingerprint.map((axis) => (
          <View key={axis.axis} style={{ gap: 4 }}>
            <View style={styles.rowBetween}>
              <Text style={{ color: tokens.textMuted, fontSize: 12 }}>{axis.axis}</Text>
              <Text style={{ color: tokens.gold, fontSize: 12, fontWeight: '800' }}>{axis.score}%</Text>
            </View>
            <View style={styles.barBg}>
              <View style={[styles.barFill, { width: `${axis.score}%`, backgroundColor: tokens.gold }]} />
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: SPACING.lg, gap: 16, paddingBottom: 40 },
  storyCard: { borderRadius: RADII.xl, borderWidth: 1.5, padding: 22 },
  card: { borderRadius: RADII.lg, borderWidth: 1, padding: 14 },
  btn: { minHeight: TOUCH_TARGET_MIN, borderRadius: RADII.md, alignItems: 'center', justifyContent: 'center' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between' },
  barBg: { height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.1)', overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },
});
