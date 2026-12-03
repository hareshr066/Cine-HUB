import React, { useEffect, useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  canRevealSpoilerContent,
  type DiaryEntry,
  type Movie,
  type MovieList,
} from '@cine-hub/core';
import { TMDB_ATTRIBUTION } from '@cine-hub/api';
import { PosterArt } from '@/components/PosterArt';
import { SpoilerBlurBox } from '@/components/SpoilerBlurBox';
import { mobileRepo, useAppStore } from '@/store/useAppStore';
import { RADII, SPACING, TOUCH_TARGET_MIN } from '@cine-hub/ui';

export default function MovieDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const {
    user,
    tokens,
    watchedMovieIds,
    watchlistMovieIds,
    toggleWatched,
    toggleWatchlist,
    dataRevision,
  } = useAppStore();

  const [movie, setMovie] = useState<Movie | null>(null);
  const [reviews, setReviews] = useState<DiaryEntry[]>([]);
  const [similar, setSimilar] = useState<Movie[]>([]);
  const [featuringLists, setFeaturingLists] = useState<MovieList[]>([]);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!id) return;
      const [m, allMovies, entries, lists] = await Promise.all([
        mobileRepo.getMovieById(id),
        mobileRepo.listMovies(),
        mobileRepo.listDiaryEntries({ movieId: id }),
        mobileRepo.listMovieLists(),
      ]);
      if (!active) return;
      setMovie(m);
      setReviews(entries.filter((e) => Boolean(e.reviewText)));
      if (m) {
        setSimilar(
          allMovies
            .filter(
              (other) =>
                other.id !== m.id &&
                (other.directorId === m.directorId ||
                  other.genres.some((g) => m.genres.includes(g)))
            )
            .slice(0, 6)
        );
      }
      setFeaturingLists(lists.filter((l) => l.items.some((it) => it.movieId === id)));
    }
    void load();
    return () => {
      active = false;
    };
  }, [id, dataRevision]);

  const histogram = useMemo(() => {
    const buckets = [1, 2, 3, 4, 5].map((star) => ({
      star,
      count: reviews.filter((r) => Math.round(r.rating ?? 0) === star).length,
    }));
    const max = Math.max(1, ...buckets.map((b) => b.count));
    return buckets.map((b) => ({ ...b, pct: Math.round((b.count / max) * 100) }));
  }, [reviews]);

  if (!movie) {
    return (
      <View style={[styles.center, { backgroundColor: tokens.bg }]}>
        <Text style={{ color: tokens.textMuted }}>Loading film details...</Text>
      </View>
    );
  }

  const hasWatched = watchedMovieIds.includes(movie.id);
  const inWatchlist = watchlistMovieIds.includes(movie.id);

  return (
    <ScrollView style={{ backgroundColor: tokens.bg }} contentContainerStyle={styles.scroll}>
      {/* Hero Header */}
      <View style={styles.heroRow}>
        <PosterArt movie={movie} width={132} height={192} />
        <View style={{ flex: 1, gap: 6 }}>
          <Text style={{ color: tokens.gold, fontSize: 13, fontWeight: '700' }}>
            {movie.tamilTitle}
          </Text>
          <Text style={[styles.title, { color: tokens.text }]}>{movie.title}</Text>
          <Text style={{ color: tokens.textMuted, fontSize: 12 }}>
            {movie.year} · {movie.certification} · {movie.runtimeMinutes} min
          </Text>
          <Text style={{ color: tokens.text, fontSize: 12 }}>
            Dir: <Text style={{ fontWeight: '700' }}>{movie.directorName}</Text>
          </Text>
          <Text style={{ color: tokens.text, fontSize: 12 }}>
            Music: <Text style={{ fontWeight: '700' }}>{movie.musicDirectorName}</Text>
          </Text>
          <View style={styles.ottPillWrap}>
            {movie.whereToWatch.ottPlatforms.map((p) => (
              <View key={p} style={[styles.ottPill, { backgroundColor: tokens.surfaceElevated }]}>
                <Text style={{ color: tokens.gold, fontSize: 10, fontWeight: '700' }}>{p}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.actionGrid}>
        <TouchableOpacity
          onPress={() => void toggleWatched(movie.id)}
          style={[
            styles.actionBtn,
            {
              backgroundColor: hasWatched ? tokens.emerald : tokens.gold,
            },
          ]}
        >
          <Ionicons name={hasWatched ? 'eye' : 'eye-off'} size={16} color="#000" />
          <Text style={styles.actionText}>{hasWatched ? 'Watched ✓' : "I've Watched It"}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => void toggleWatchlist(movie.id)}
          style={[
            styles.actionBtn,
            {
              backgroundColor: inWatchlist ? tokens.goldSoft : tokens.surfaceElevated,
              borderWidth: 1,
              borderColor: inWatchlist ? tokens.gold : tokens.border,
            },
          ]}
        >
          <Ionicons
            name={inWatchlist ? 'bookmark' : 'bookmark-outline'}
            size={16}
            color={inWatchlist ? tokens.gold : tokens.text}
          />
          <Text style={{ color: tokens.text, fontSize: 12, fontWeight: '700' }}>
            {inWatchlist ? 'Watchlisted' : 'Watchlist'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.push('/(tabs)/log')}
          style={[styles.actionBtn, { backgroundColor: tokens.surfaceElevated }]}
        >
          <Ionicons name="add-circle" size={16} color={tokens.gold} />
          <Text style={{ color: tokens.text, fontSize: 12, fontWeight: '700' }}>Log</Text>
        </TouchableOpacity>
      </View>

      {/* FDFS Live Mode Entry */}
      {movie.isLiveFdfs && (
        <TouchableOpacity
          onPress={() => router.push(`/live/${movie.id}`)}
          style={[
            styles.liveCta,
            { backgroundColor: 'rgba(239,68,68,0.14)', borderColor: tokens.crimson },
          ]}
        >
          <View>
            <Text style={{ color: tokens.crimson, fontWeight: '900', fontSize: 13 }}>
              🔴 FDFS LIVE MODE ACTIVE
            </Text>
            <Text style={{ color: tokens.text, fontSize: 12 }}>
              Join Spoiler-Shielded Threads, Interval Poll & Verdict Forecast →
            </Text>
          </View>
        </TouchableOpacity>
      )}

      {/* Synopsis & Cast */}
      <View style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
        <Text style={[styles.sectionTitle, { color: tokens.text }]}>Synopsis & Cast</Text>
        <Text style={{ color: tokens.textMuted, fontSize: 13, lineHeight: 20, marginTop: 6 }}>
          {movie.synopsis}
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
          {movie.castNames.map((name) => (
            <View key={name} style={[styles.castPill, { backgroundColor: tokens.surfaceElevated }]}>
              <Text style={{ color: tokens.text, fontSize: 12, fontWeight: '600' }}>{name}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Rating Histogram */}
      <View style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
        <View style={styles.rowBetween}>
          <Text style={[styles.sectionTitle, { color: tokens.text }]}>Fan Ratings</Text>
          <Text style={{ color: tokens.gold, fontWeight: '900', fontSize: 15 }}>
            {movie.avgRating.toFixed(1)}★ ({movie.ratingCount})
          </Text>
        </View>
        <View style={{ gap: 6, marginTop: 10 }}>
          {histogram.map((h) => (
            <View key={h.star} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={{ color: tokens.textMuted, fontSize: 11, width: 24 }}>{h.star}★</Text>
              <View style={styles.barBg}>
                <View
                  style={[styles.barFill, { width: `${Math.max(8, h.pct)}%`, backgroundColor: tokens.gold }]}
                />
              </View>
              <Text style={{ color: tokens.textMuted, fontSize: 11, width: 24 }}>{h.count}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Reviews (Spoiler-Gated) */}
      <View style={{ gap: 10 }}>
        <Text style={[styles.sectionTitle, { color: tokens.text }]}>
          Fan Reviews ({reviews.length})
        </Text>
        {reviews.slice(0, 6).map((rev) => {
          const canSee = canRevealSpoilerContent(
            rev.containsSpoilers,
            rev.userId,
            hasWatched,
            user?.id
          );
          return (
            <View
              key={rev.id}
              style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.border }]}
            >
              <View style={styles.rowBetween}>
                <Text style={{ color: tokens.text, fontWeight: '700', fontSize: 12 }}>
                  {rev.watchedDate} · {rev.medium.toUpperCase()}
                </Text>
                {typeof rev.rating === 'number' && (
                  <Text style={{ color: tokens.gold, fontWeight: '800', fontSize: 12 }}>
                    {rev.rating.toFixed(1)}★
                  </Text>
                )}
              </View>
              <View style={{ marginTop: 8 }}>
                <SpoilerBlurBox
                  revealed={canSee}
                  text={rev.reviewText ?? ''}
                  autoTagged={rev.autoRetaggedSpoiler}
                  onUnlock={() => void toggleWatched(movie.id)}
                />
              </View>
            </View>
          );
        })}
      </View>

      {/* Lists featuring this film */}
      {featuringLists.length > 0 && (
        <View style={{ gap: 8 }}>
          <Text style={[styles.sectionTitle, { color: tokens.text }]}>Featured in Lists</Text>
          {featuringLists.map((lst) => (
            <View
              key={lst.id}
              style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.border }]}
            >
              <Text style={{ color: tokens.text, fontWeight: '700', fontSize: 13 }}>{lst.title}</Text>
              <Text style={{ color: tokens.textMuted, fontSize: 11 }}>by {lst.ownerName}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Similar Films */}
      {similar.length > 0 && (
        <View style={{ gap: 8 }}>
          <Text style={[styles.sectionTitle, { color: tokens.text }]}>Similar Tamil Films</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              {similar.map((s) => (
                <PosterArt
                  key={s.id}
                  movie={s}
                  width={120}
                  height={172}
                  onPress={() => router.push(`/movie/${s.id}`)}
                />
              ))}
            </View>
          </ScrollView>
        </View>
      )}

      <Text style={{ color: tokens.textMuted, fontSize: 10, textAlign: 'center', marginTop: 12 }}>
        {TMDB_ATTRIBUTION}
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: SPACING.lg, gap: 16, paddingBottom: 40 },
  heroRow: { flexDirection: 'row', gap: 14 },
  title: { fontSize: 22, fontWeight: '900' },
  ottPillWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  ottPill: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  actionGrid: { flexDirection: 'row', gap: 8 },
  actionBtn: {
    flex: 1,
    minHeight: TOUCH_TARGET_MIN,
    borderRadius: RADII.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  actionText: { color: '#000', fontSize: 12, fontWeight: '800' },
  liveCta: { padding: 14, borderRadius: RADII.lg, borderWidth: 1.5 },
  card: { borderRadius: RADII.lg, borderWidth: 1, padding: 14 },
  sectionTitle: { fontSize: 15, fontWeight: '800' },
  castPill: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: RADII.full },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  barBg: { flex: 1, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.08)', overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },
});
