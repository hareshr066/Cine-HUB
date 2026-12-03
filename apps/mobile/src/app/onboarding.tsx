import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { type AppLocale, type Movie } from '@cine-hub/core';
import {
  mobileRepo,
  requestPushAfterValue,
  triggerHaptic,
  useAppStore,
} from '@/store/useAppStore';
import { RADII, SPACING, TOUCH_TARGET_MIN } from '@cine-hub/ui';

const ACTORS = ['Vikramaditya Raj', 'Harish Kavin', 'Nila Selvan', 'Aravind Swaminathan', 'Kiran Ashwin'];
const GENRES = ['Action', 'Thriller', 'Drama', 'Musical', 'Comedy', 'Family', 'Sci-Fi'];
const ERAS = ['1980s', '1990s', '2000s', '2010s', '2020s'];

export default function OnboardingScreen() {
  const router = useRouter();
  const { tokens, locale, setLocale, refreshUserState, bumpRevision } = useAppStore();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [favActors, setFavActors] = useState<string[]>(['Vikramaditya Raj']);
  const [favGenres, setFavGenres] = useState<string[]>(['Action', 'Thriller']);
  const [favEras, setFavEras] = useState<string[]>(['1990s', '2020s']);
  const [quickRatings, setQuickRatings] = useState<Record<string, number>>({});
  const [notifHint, setNotifHint] = useState<string | null>(null);

  useEffect(() => {
    void mobileRepo.listMovies().then((list) => setMovies(list.slice(0, 12)));
  }, []);

  const toggleItem = (list: string[], setList: (v: string[]) => void, item: string) => {
    void triggerHaptic('light');
    setList(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  };

  const toggleQuickRate = (movieId: string) => {
    void triggerHaptic('light');
    setQuickRatings((prev) => {
      const next = { ...prev };
      if (next[movieId]) delete next[movieId];
      else next[movieId] = 4.5;
      return next;
    });
  };

  const handleFinish = async () => {
    const entries = Object.entries(quickRatings).map(([movieId, rating]) => ({ movieId, rating }));
    await mobileRepo.completeOnboarding({
      locale,
      tasteProfile: {
        favoriteActors: favActors,
        favoriteDirectors: ['K. Elango', 'Meera Krishnan'],
        favoriteGenres: favGenres,
        favoriteEras: favEras,
      },
      quickRatings: entries,
    });
    await triggerHaptic('success');
    await refreshUserState();
    bumpRevision();
    // Ask notification permission AFTER showing onboarding value!
    const perm = await requestPushAfterValue();
    setNotifHint(`Badge unlocked! Notifications: ${perm}`);
    router.replace('/(tabs)');
  };

  return (
    <ScrollView style={{ backgroundColor: tokens.bg }} contentContainerStyle={styles.scroll}>
      <Text style={[styles.title, { color: tokens.gold }]}>Welcome to Kollywood</Text>
      <Text style={{ color: tokens.textMuted, fontSize: 13 }}>
        Pick your language, favorite stars, and tap movies you’ve loved to seed your Cine Hub feed.
      </Text>

      <Text style={[styles.label, { color: tokens.text }]}>1. Preferred UI Language</Text>
      <View style={styles.wrap}>
        {(['en', 'ta', 'tanglish'] as AppLocale[]).map((loc) => (
          <TouchableOpacity
            key={loc}
            onPress={() => setLocale(loc)}
            style={[styles.chip, { backgroundColor: locale === loc ? tokens.gold : tokens.surfaceElevated }]}
          >
            <Text style={{ color: locale === loc ? '#000' : tokens.text, fontWeight: '700', fontSize: 12 }}>
              {loc === 'en' ? 'English' : loc === 'ta' ? 'தமிழ்' : 'Tanglish'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={[styles.label, { color: tokens.text }]}>2. Favorite Actors & Genres</Text>
      <View style={styles.wrap}>
        {ACTORS.map((a) => (
          <TouchableOpacity
            key={a}
            onPress={() => toggleItem(favActors, setFavActors, a)}
            style={[styles.chip, { backgroundColor: favActors.includes(a) ? tokens.gold : tokens.surfaceElevated }]}
          >
            <Text style={{ color: favActors.includes(a) ? '#000' : tokens.text, fontSize: 12, fontWeight: '700' }}>
              {a}
            </Text>
          </TouchableOpacity>
        ))}
        {GENRES.map((g) => (
          <TouchableOpacity
            key={g}
            onPress={() => toggleItem(favGenres, setFavGenres, g)}
            style={[styles.chip, { backgroundColor: favGenres.includes(g) ? tokens.teal : tokens.surfaceElevated }]}
          >
            <Text style={{ color: favGenres.includes(g) ? '#000' : tokens.text, fontSize: 12, fontWeight: '700' }}>
              {g}
            </Text>
          </TouchableOpacity>
        ))}
        {ERAS.map((e) => (
          <TouchableOpacity
            key={e}
            onPress={() => toggleItem(favEras, setFavEras, e)}
            style={[styles.chip, { backgroundColor: favEras.includes(e) ? tokens.goldSoft : tokens.surfaceElevated }]}
          >
            <Text style={{ color: tokens.text, fontSize: 12, fontWeight: '700' }}>{e}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={[styles.label, { color: tokens.text }]}>
        3. Tap Films You’ve Loved ({Object.keys(quickRatings).length}/10 selected)
      </Text>
      <View style={styles.wrap}>
        {movies.map((m) => {
          const rated = Boolean(quickRatings[m.id]);
          return (
            <TouchableOpacity
              key={m.id}
              onPress={() => toggleQuickRate(m.id)}
              style={[
                styles.posterPick,
                {
                  backgroundColor: rated ? tokens.goldSoft : tokens.surface,
                  borderColor: rated ? tokens.gold : tokens.border,
                },
              ]}
            >
              <Text style={{ color: tokens.text, fontSize: 12, fontWeight: '800' }}>{m.title}</Text>
              <Text style={{ color: tokens.gold, fontSize: 11 }}>{rated ? '4.5★ Loved ✓' : m.year}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {notifHint && <Text style={{ color: tokens.emerald, fontSize: 12 }}>{notifHint}</Text>}

      <TouchableOpacity onPress={() => void handleFinish()} style={[styles.finishBtn, { backgroundColor: tokens.gold }]}>
        <Text style={{ color: '#000', fontWeight: '900', fontSize: 15 }}>
          Unlock “Welcome to Kollywood” Badge (+100 XP)
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: SPACING.lg, gap: 14, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: '900' },
  label: { fontSize: 14, fontWeight: '800', marginTop: 4 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: RADII.full, minHeight: 36, justifyContent: 'center' },
  posterPick: { width: '48%', padding: 12, borderRadius: RADII.md, borderWidth: 1 },
  finishBtn: { minHeight: TOUCH_TARGET_MIN + 6, borderRadius: RADII.lg, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
});
