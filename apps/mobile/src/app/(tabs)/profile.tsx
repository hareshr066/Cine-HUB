import React, { useEffect, useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  BADGE_DEFINITIONS,
  computeUserBadgeProgress,
  type BadgeId,
  type CineWrappedSummary,
  type DiaryEntry,
  type Movie,
  type MovieList,
  type TasteMatch,
  type User,
} from '@cine-hub/core';
import { PosterArt } from '@/components/PosterArt';
import { mobileRepo, useAppStore } from '@/store/useAppStore';
import { RADII, SPACING, TOUCH_TARGET_MIN } from '@cine-hub/ui';

type ProfileTab = 'diary' | 'watchlist' | 'badges' | 'social';

export default function ProfileTabScreen() {
  const router = useRouter();
  const { user, tokens, watchlistMovieIds, dataRevision } = useAppStore();
  const [subTab, setSubTab] = useState<ProfileTab>('diary');
  const [movies, setMovies] = useState<Movie[]>([]);
  const [diary, setDiary] = useState<DiaryEntry[]>([]);
  const [allDiary, setAllDiary] = useState<DiaryEntry[]>([]);
  const [lists, setLists] = useState<MovieList[]>([]);
  const [wrapped, setWrapped] = useState<CineWrappedSummary | null>(null);
  const [peers, setPeers] = useState<User[]>([]);
  const [selectedPeerId, setSelectedPeerId] = useState('user-divya');
  const [tasteMatch, setTasteMatch] = useState<TasteMatch | null>(null);
  const [tonightPick, setTonightPick] = useState<Movie | null>(null);
  const [watchlistSort, setWatchlistSort] = useState<'rating' | 'runtime' | 'title'>('rating');

  useEffect(() => {
    let active = true;
    async function load() {
      const [m, allD, l, uList] = await Promise.all([
        mobileRepo.listMovies(),
        mobileRepo.listDiaryEntries(),
        mobileRepo.listMovieLists(),
        mobileRepo.listUsers(),
      ]);
      if (!active) return;
      setMovies(m);
      setAllDiary(allD);
      setLists(l);
      setPeers(uList.filter((u) => !u.isFlaggedSuspicious && u.id !== user?.id).slice(0, 5));
      if (user) {
        setDiary(allD.filter((d) => d.userId === user.id));
        const [w, tm] = await Promise.all([
          mobileRepo.getCineWrapped(user.id),
          mobileRepo.getTasteMatch(selectedPeerId),
        ]);
        if (!active) return;
        setWrapped(w);
        setTasteMatch(tm);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [user, selectedPeerId, dataRevision]);

  const movieById = useMemo(() => new Map(movies.map((m) => [m.id, m])), [movies]);

  const watchlistMovies = useMemo(() => {
    const items = watchlistMovieIds.map((id) => movieById.get(id)).filter((m): m is Movie => Boolean(m));
    return items.sort((a, b) => {
      if (watchlistSort === 'rating') return b.avgRating - a.avgRating;
      if (watchlistSort === 'runtime') return a.runtimeMinutes - b.runtimeMinutes;
      return a.title.localeCompare(b.title);
    });
  }, [watchlistMovieIds, movieById, watchlistSort]);

  const badgeProgress = useMemo(() => {
    if (!user) return null;
    const dec = new Map(movies.map((m) => [m.id, m.decade]));
    const dir = new Map(movies.map((m) => [m.id, m.directorName]));
    const mus = new Map(movies.map((m) => [m.id, m.musicDirectorName]));
    return computeUserBadgeProgress(user, allDiary, dec, dir, mus, 2);
  }, [user, movies, allDiary]);

  const pickTonight = () => {
    if (watchlistMovies.length === 0) return;
    const chosen = watchlistMovies[Math.floor(Math.random() * watchlistMovies.length)];
    setTonightPick(chosen);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: tokens.bg }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Profile Header */}
        <View style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
          <View style={styles.rowBetween}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: tokens.text, fontSize: 20, fontWeight: '900' }}>
                {user?.displayName ?? 'Tamil Film Fan'}
              </Text>
              <Text style={{ color: tokens.textMuted, fontSize: 12 }}>
                @{user?.handle ?? 'guest'} · {user?.city ?? 'Chennai'} · Lv.{user?.level ?? 1} {user?.levelTitle ?? ''}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => router.push('/settings')}
              style={[styles.iconBtn, { backgroundColor: tokens.surfaceElevated }]}
              accessibilityLabel="Settings"
            >
              <Ionicons name="settings-outline" size={20} color={tokens.text} />
            </TouchableOpacity>
          </View>
          <Text style={{ color: tokens.textMuted, fontSize: 12, marginTop: 6 }}>
            {user?.bio}
          </Text>

          {/* Cine Wrapped CTA */}
          <TouchableOpacity
            onPress={() => router.push('/wrapped')}
            style={[styles.wrappedCta, { backgroundColor: tokens.goldSoft, borderColor: tokens.gold }]}
          >
            <Text style={{ color: tokens.gold, fontWeight: '900', fontSize: 13 }}>
              ✨ View Your 2026 Cine Wrapped ({wrapped?.totalWatched ?? diary.length} films · {wrapped?.hoursWatched ?? 0} hrs) →
            </Text>
          </TouchableOpacity>
        </View>

        {/* Sub-Tabs */}
        <View style={styles.subTabs}>
          {(
            [
              { id: 'diary', label: 'Diary' },
              { id: 'watchlist', label: 'Watchlist' },
              { id: 'badges', label: 'Badges & Stats' },
              { id: 'social', label: 'Taste & Lists' },
            ] as const
          ).map((tab) => (
            <TouchableOpacity
              key={tab.id}
              onPress={() => setSubTab(tab.id)}
              style={[
                styles.subTabBtn,
                { backgroundColor: subTab === tab.id ? tokens.gold : tokens.surfaceElevated },
              ]}
            >
              <Text
                style={{
                  color: subTab === tab.id ? '#000' : tokens.textMuted,
                  fontSize: 12,
                  fontWeight: '800',
                }}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* DIARY + CALENDAR HEATMAP */}
        {subTab === 'diary' && (
          <View style={{ gap: 12 }}>
            <View style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
              <Text style={[styles.sectionTitle, { color: tokens.text }]}>2026 Monthly Activity Heatmap</Text>
              <View style={styles.heatmapRow}>
                {(wrapped?.monthlyCounts ?? []).map((m) => (
                  <View key={m.month} style={{ alignItems: 'center', gap: 4 }}>
                    <View
                      style={[
                        styles.heatCell,
                        {
                          backgroundColor:
                            m.count >= 3
                              ? tokens.gold
                              : m.count >= 1
                                ? 'rgba(245,185,66,0.45)'
                                : tokens.surfaceElevated,
                        },
                      ]}
                    >
                      <Text style={{ fontSize: 10, fontWeight: '800', color: m.count > 0 ? '#000' : tokens.textMuted }}>
                        {m.count}
                      </Text>
                    </View>
                    <Text style={{ color: tokens.textMuted, fontSize: 10 }}>{m.month}</Text>
                  </View>
                ))}
              </View>
            </View>

            {diary.map((entry) => {
              const m = movieById.get(entry.movieId);
              return (
                <TouchableOpacity
                  key={entry.id}
                  onPress={() => router.push(`/movie/${entry.movieId}`)}
                  style={[styles.diaryRow, { backgroundColor: tokens.surface, borderColor: tokens.border }]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: tokens.gold, fontSize: 11, fontWeight: '700' }}>
                      {entry.watchedDate} · {entry.medium.toUpperCase()} {entry.rewatch ? '· 🔁 Rewatch' : ''}
                    </Text>
                    <Text style={{ color: tokens.text, fontSize: 14, fontWeight: '800', marginTop: 2 }}>
                      {m?.title ?? entry.movieId}
                    </Text>
                    {entry.reviewText && (
                      <Text style={{ color: tokens.textMuted, fontSize: 12, marginTop: 2 }} numberOfLines={2}>
                        {entry.reviewText}
                      </Text>
                    )}
                  </View>
                  {typeof entry.rating === 'number' && (
                    <Text style={{ color: tokens.gold, fontWeight: '900', fontSize: 14 }}>
                      {entry.rating.toFixed(1)}★
                    </Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* WATCHLIST + TONIGHT'S PICK */}
        {subTab === 'watchlist' && (
          <View style={{ gap: 12 }}>
            <View style={styles.rowBetween}>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {(['rating', 'runtime', 'title'] as const).map((s) => (
                  <TouchableOpacity
                    key={s}
                    onPress={() => setWatchlistSort(s)}
                    style={[
                      styles.sortChip,
                      { backgroundColor: watchlistSort === s ? tokens.gold : tokens.surfaceElevated },
                    ]}
                  >
                    <Text style={{ color: watchlistSort === s ? '#000' : tokens.textMuted, fontSize: 11, fontWeight: '700' }}>
                      Sort: {s}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <TouchableOpacity
                onPress={pickTonight}
                style={[styles.sortChip, { backgroundColor: tokens.teal }]}
              >
                <Text style={{ color: '#000', fontSize: 11, fontWeight: '900' }}>🎲 Tonight’s Pick</Text>
              </TouchableOpacity>
            </View>

            {tonightPick && (
              <TouchableOpacity
                onPress={() => router.push(`/movie/${tonightPick.id}`)}
                style={[styles.card, { backgroundColor: tokens.goldSoft, borderColor: tokens.gold }]}
              >
                <Text style={{ color: tokens.gold, fontWeight: '900', fontSize: 12 }}>TONIGHT’S PICK</Text>
                <Text style={{ color: tokens.text, fontWeight: '800', fontSize: 16 }}>
                  {tonightPick.title} ({tonightPick.year}) · {tonightPick.runtimeMinutes}m
                </Text>
              </TouchableOpacity>
            )}

            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
              {watchlistMovies.map((m) => (
                <PosterArt
                  key={m.id}
                  movie={m}
                  width={150}
                  height={212}
                  onPress={() => router.push(`/movie/${m.id}`)}
                />
              ))}
            </View>
          </View>
        )}

        {/* STATS & 12 BADGES */}
        {subTab === 'badges' && (
          <View style={{ gap: 12 }}>
            {wrapped && (
              <View style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.border, gap: 6 }]}>
                <Text style={[styles.sectionTitle, { color: tokens.text }]}>Personal Cinema Stats</Text>
                <Text style={{ color: tokens.textMuted, fontSize: 12 }}>
                  Films: {wrapped.totalWatched} · Hours: {wrapped.hoursWatched}h · Avg: {wrapped.averageRating}★ · Rewatches: {wrapped.rewatchRatioPct}%
                </Text>
                <Text style={{ color: tokens.textMuted, fontSize: 12 }}>
                  Theatre: {wrapped.theatreCount} · OTT: {wrapped.ottCount} · Top Director: {wrapped.topDirector}
                </Text>
              </View>
            )}

            <View style={styles.badgeGrid}>
              {(Object.keys(BADGE_DEFINITIONS) as BadgeId[]).map((bId) => {
                const def = BADGE_DEFINITIONS[bId];
                const prog = badgeProgress?.[bId];
                return (
                  <View
                    key={bId}
                    style={[
                      styles.badgeCard,
                      {
                        backgroundColor: prog?.earned ? tokens.goldSoft : tokens.surface,
                        borderColor: prog?.earned ? tokens.gold : tokens.border,
                      },
                    ]}
                  >
                    <Text style={{ fontSize: 22 }}>{def.emoji}</Text>
                    <Text style={{ color: tokens.text, fontWeight: '800', fontSize: 13, marginTop: 4 }}>
                      {def.name}
                    </Text>
                    <Text style={{ color: tokens.gold, fontSize: 10 }}>
                      {prog?.current ?? 0}/{prog?.target ?? def.target} {prog?.earned ? '✓ Earned' : ''}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* TASTE MATCH & LISTS */}
        {subTab === 'social' && (
          <View style={{ gap: 12 }}>
            <View style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.border, gap: 8 }]}>
              <Text style={[styles.sectionTitle, { color: tokens.text }]}>Taste Match With Friends</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {peers.map((p) => (
                    <TouchableOpacity
                      key={p.id}
                      onPress={() => setSelectedPeerId(p.id)}
                      style={[
                        styles.sortChip,
                        { backgroundColor: selectedPeerId === p.id ? tokens.gold : tokens.surfaceElevated },
                      ]}
                    >
                      <Text style={{ color: selectedPeerId === p.id ? '#000' : tokens.text, fontSize: 12, fontWeight: '700' }}>
                        {p.displayName.split(' ')[0]}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
              {tasteMatch && (
                <View style={{ marginTop: 4, gap: 4 }}>
                  <Text style={{ color: tokens.gold, fontSize: 20, fontWeight: '900' }}>
                    {tasteMatch.compatibilityPct}% Taste Match
                  </Text>
                  <Text style={{ color: tokens.textMuted, fontSize: 12 }}>
                    Shared films: {tasteMatch.sharedCount} · Both loved:{' '}
                    {tasteMatch.bothLoved.map((m) => m.title).join(', ') || 'Keep logging to compare!'}
                  </Text>
                </View>
              )}
            </View>

            {lists.map((l) => (
              <View
                key={l.id}
                style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.border }]}
              >
                <Text style={{ color: tokens.text, fontWeight: '800', fontSize: 14 }}>{l.title}</Text>
                <Text style={{ color: tokens.textMuted, fontSize: 12, marginTop: 2 }}>{l.description}</Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: SPACING.lg, gap: 14, paddingBottom: 40 },
  card: { borderRadius: RADII.lg, borderWidth: 1, padding: 14 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  iconBtn: { width: TOUCH_TARGET_MIN, height: TOUCH_TARGET_MIN, borderRadius: RADII.md, alignItems: 'center', justifyContent: 'center' },
  wrappedCta: { marginTop: 12, padding: 12, borderRadius: RADII.md, borderWidth: 1 },
  subTabs: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  subTabBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: RADII.full },
  sectionTitle: { fontSize: 15, fontWeight: '800' },
  heatmapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  heatCell: { width: 28, height: 28, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  diaryRow: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: RADII.md, borderWidth: 1, gap: 10 },
  sortChip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: RADII.full },
  badgeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  badgeCard: { width: '48%', borderRadius: RADII.md, borderWidth: 1, padding: 12 },
});
