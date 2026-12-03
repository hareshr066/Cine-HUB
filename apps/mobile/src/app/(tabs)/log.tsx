import React, { useEffect, useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { getIstDateString, type Movie, type WatchMedium } from '@cine-hub/core';
import { RatingStars } from '@/components/RatingStars';
import { mobileRepo, triggerHaptic, useAppStore } from '@/store/useAppStore';
import { RADII, SPACING, TOUCH_TARGET_MIN } from '@cine-hub/ui';

export default function QuickLogScreen() {
  const router = useRouter();
  const { tokens, t, refreshUserState, bumpRevision } = useAppStore();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [query, setQuery] = useState('');
  const [selectedMovieId, setSelectedMovieId] = useState('jana-nayagan');
  const [rating, setRating] = useState(4.5);
  const [medium, setMedium] = useState<WatchMedium>('theatre');
  const [venue, setVenue] = useState('Rohini Silver Screens');
  const [rewatch, setRewatch] = useState(false);
  const [containsSpoilers, setContainsSpoilers] = useState(false);
  const [simulateOffline, setSimulateOffline] = useState(false);
  const [reviewText, setReviewText] = useState('');
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  useEffect(() => {
    void mobileRepo.listMovies().then(setMovies);
  }, []);

  const matchingMovies = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return movies.slice(0, 8);
    return movies
      .filter(
        (m) =>
          m.title.toLowerCase().includes(q) ||
          m.tamilTitle.includes(query.trim()) ||
          m.tanglishKeywords.some((k) => k.includes(q))
      )
      .slice(0, 8);
  }, [movies, query]);

  const selectedMovie = movies.find((m) => m.id === selectedMovieId) ?? movies[0];

  const handleSave = async () => {
    if (!selectedMovie) return;
    const res = await mobileRepo.addDiaryEntry({
      movieId: selectedMovie.id,
      watchedDate: getIstDateString(),
      rating,
      liked: rating >= 4,
      rewatch,
      medium,
      theatreOrPlatform: venue,
      reviewText: reviewText.trim() || undefined,
      containsSpoilers,
      offlineSimulated: simulateOffline,
    });
    await triggerHaptic('success');
    await refreshUserState();
    bumpRevision();
    setReviewText('');
    setSavedBanner(
      res.queuedOffline
        ? `${t.diary.offlineQueued} (+${res.xpAwarded} XP queued)`
        : `Logged ${selectedMovie.title} (${rating.toFixed(1)}★)! +${res.xpAwarded} XP 🔥`
    );
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: tokens.bg }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.title, { color: tokens.text }]}>{t.diary.quickLogTitle}</Text>
        <Text style={{ color: tokens.textMuted, fontSize: 12 }}>
          Log a watch in under 5 seconds — works offline too.
        </Text>

        {/* Quick Movie Picker */}
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search Tamil movie to log..."
          placeholderTextColor={tokens.textMuted}
          style={[styles.input, { backgroundColor: tokens.surface, borderColor: tokens.border, color: tokens.text }]}
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {matchingMovies.map((m) => {
              const active = m.id === selectedMovie?.id;
              return (
                <TouchableOpacity
                  key={m.id}
                  onPress={() => setSelectedMovieId(m.id)}
                  style={[
                    styles.moviePill,
                    {
                      backgroundColor: active ? tokens.gold : tokens.surfaceElevated,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: active ? '#000' : tokens.text,
                      fontSize: 12,
                      fontWeight: '700',
                    }}
                  >
                    {m.title} ({m.year})
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>

        {/* Half-Star Rating */}
        <View style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
          <Text style={[styles.label, { color: tokens.textMuted }]}>{t.diary.ratePrompt}</Text>
          <View style={{ marginTop: 6 }}>
            <RatingStars value={rating} onChange={setRating} size={28} />
          </View>
        </View>

        {/* Medium & Venue */}
        <View style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.border, gap: 10 }]}>
          <Text style={[styles.label, { color: tokens.textMuted }]}>Watched At</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {(['theatre', 'ott', 'home'] as WatchMedium[]).map((m) => (
              <TouchableOpacity
                key={m}
                onPress={() => {
                  setMedium(m);
                  if (m === 'ott') setVenue('Sun NXT');
                  else if (m === 'theatre') setVenue('Rohini Silver Screens');
                  else setVenue('Home Screening');
                }}
                style={[
                  styles.mediumBtn,
                  { backgroundColor: medium === m ? tokens.gold : tokens.surfaceElevated },
                ]}
              >
                <Text style={{ color: medium === m ? '#000' : tokens.text, fontWeight: '700', fontSize: 12 }}>
                  {m.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <TextInput
            value={venue}
            onChangeText={setVenue}
            placeholder="Theatre or OTT platform"
            placeholderTextColor={tokens.textMuted}
            style={[styles.input, { backgroundColor: tokens.surfaceElevated, borderColor: tokens.border, color: tokens.text }]}
          />
        </View>

        {/* Review & Flags */}
        <View style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.border, gap: 10 }]}>
          <TextInput
            value={reviewText}
            onChangeText={setReviewText}
            multiline
            numberOfLines={3}
            placeholder="Optional short or long review (Tamil / English / Tanglish)..."
            placeholderTextColor={tokens.textMuted}
            style={[
              styles.textarea,
              { backgroundColor: tokens.surfaceElevated, borderColor: tokens.border, color: tokens.text },
            ]}
          />

          <View style={styles.switchRow}>
            <Text style={{ color: tokens.text, fontSize: 13 }}>Rewatch</Text>
            <Switch value={rewatch} onValueChange={setRewatch} />
          </View>
          <View style={styles.switchRow}>
            <Text style={{ color: tokens.text, fontSize: 13 }}>{t.diary.spoilerToggle}</Text>
            <Switch value={containsSpoilers} onValueChange={setContainsSpoilers} />
          </View>
          <View style={styles.switchRow}>
            <Text style={{ color: tokens.textMuted, fontSize: 12 }}>Simulate patchy network (Offline Queue)</Text>
            <Switch value={simulateOffline} onValueChange={setSimulateOffline} />
          </View>
        </View>

        {savedBanner && (
          <TouchableOpacity
            onPress={() => router.push('/(tabs)/profile')}
            style={[styles.savedBox, { backgroundColor: 'rgba(16,185,129,0.16)', borderColor: tokens.emerald }]}
          >
            <Text style={{ color: tokens.emerald, fontWeight: '800', fontSize: 13 }}>{savedBanner}</Text>
            <Text style={{ color: tokens.textMuted, fontSize: 11, marginTop: 2 }}>
              Tap to view your Diary & Heatmap →
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          onPress={() => void handleSave()}
          style={[styles.saveBtn, { backgroundColor: tokens.gold }]}
        >
          <Text style={{ color: '#000', fontWeight: '900', fontSize: 15 }}>{t.diary.saveEntry}</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: SPACING.lg, gap: 14, paddingBottom: 40 },
  title: { fontSize: 22, fontWeight: '900' },
  input: {
    borderRadius: RADII.md,
    borderWidth: 1,
    paddingHorizontal: 12,
    minHeight: TOUCH_TARGET_MIN,
    fontSize: 14,
  },
  textarea: {
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: 12,
    minHeight: 82,
    fontSize: 14,
    textAlignVertical: 'top',
  },
  moviePill: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: RADII.full },
  card: { borderRadius: RADII.lg, borderWidth: 1, padding: 14 },
  label: { fontSize: 12, fontWeight: '700' },
  mediumBtn: {
    flex: 1,
    minHeight: 40,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  savedBox: { borderRadius: RADII.md, borderWidth: 1, padding: 12 },
  saveBtn: {
    minHeight: 50,
    borderRadius: RADII.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
