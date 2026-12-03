import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  type ActivityEvent,
  type AppLocale,
  type Movie,
  type Quest,
  type UserQuestProgress,
} from '@cine-hub/core';
import { PosterArt } from '@/components/PosterArt';
import { mobileRepo, useAppStore } from '@/store/useAppStore';
import { RADII, SPACING, TOUCH_TARGET_MIN } from '@cine-hub/ui';

export default function HomeTabScreen() {
  const router = useRouter();
  const {
    user,
    tokens,
    t,
    locale,
    setLocale,
    theme,
    toggleTheme,
    dataRevision,
    offlineQueueCount,
  } = useAppStore();

  const [liveMovies, setLiveMovies] = useState<Movie[]>([]);
  const [recs, setRecs] = useState<Array<{ movie: Movie; score: number; reason: string }>>([]);
  const [activity, setActivity] = useState<ActivityEvent[]>([]);
  const [quests, setQuests] = useState<Quest[]>([]);
  const [questProgress, setQuestProgress] = useState<UserQuestProgress[]>([]);

  useEffect(() => {
    let active = true;
    async function load() {
      const [movies, feed, qList, qProg, recList] = await Promise.all([
        mobileRepo.listMovies(),
        mobileRepo.listActivityFeed(),
        mobileRepo.listQuests(),
        user ? mobileRepo.listUserQuestProgress(user.id) : Promise.resolve([]),
        user ? mobileRepo.getRecommendations(user.id) : Promise.resolve([]),
      ]);
      if (!active) return;
      setLiveMovies(movies.filter((m) => m.isLiveFdfs));
      setActivity(feed.slice(0, 10));
      setQuests(qList.filter((q) => q.cadence === 'daily').slice(0, 3));
      setQuestProgress(qProg);
      setRecs(recList.slice(0, 8));
    }
    void load();
    return () => {
      active = false;
    };
  }, [user, dataRevision]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: tokens.bg }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Top Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.brand, { color: tokens.gold }]}>{t.appName}</Text>
            <Text style={[styles.subtitle, { color: tokens.textMuted }]}>
              {user
                ? `Lv.${user.level} ${user.levelTitle} · 🔥 ${user.streakDays}d`
                : t.tagline}
            </Text>
          </View>

          <View style={styles.headerActions}>
            <TouchableOpacity
              onPress={toggleTheme}
              style={[styles.iconBtn, { backgroundColor: tokens.surfaceElevated }]}
              accessibilityLabel="Toggle theme"
            >
              <Ionicons
                name={theme === 'dark' ? 'sunny' : 'moon'}
                size={18}
                color={tokens.gold}
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push('/clubs')}
              style={[styles.iconBtn, { backgroundColor: tokens.surfaceElevated }]}
              accessibilityLabel="Fan clubs"
            >
              <Ionicons name="people" size={18} color={tokens.text} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Language Toggle Row */}
        <View style={styles.langRow}>
          {(['en', 'ta', 'tanglish'] as AppLocale[]).map((loc) => (
            <TouchableOpacity
              key={loc}
              onPress={() => setLocale(loc)}
              style={[
                styles.langChip,
                {
                  backgroundColor: locale === loc ? tokens.gold : tokens.surfaceElevated,
                },
              ]}
            >
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '700',
                  color: locale === loc ? '#000' : tokens.textMuted,
                }}
              >
                {loc === 'en' ? 'English' : loc === 'ta' ? 'தமிழ்' : 'Tanglish'}
              </Text>
            </TouchableOpacity>
          ))}

          {offlineQueueCount > 0 && (
            <TouchableOpacity
              onPress={() => void mobileRepo.syncOfflineQueue().then(() => useAppStore.getState().refreshUserState())}
              style={[styles.langChip, { backgroundColor: tokens.teal }]}
            >
              <Text style={{ fontSize: 11, fontWeight: '800', color: '#000' }}>
                Sync {offlineQueueCount} Offline
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Onboarding Banner if not completed */}
        {user && !user.onboardingCompleted && (
          <TouchableOpacity
            onPress={() => router.push('/onboarding')}
            style={[styles.card, { backgroundColor: tokens.goldSoft, borderColor: tokens.gold }]}
          >
            <Text style={[styles.cardTitle, { color: tokens.gold }]}>
              🎬 Seed Your Tamil Taste Profile
            </Text>
            <Text style={{ color: tokens.text, fontSize: 12, marginTop: 4 }}>
              Quick-rate 10 films to unlock “Welcome to Kollywood” badge & +100 XP →
            </Text>
          </TouchableOpacity>
        )}

        {/* Prominent FDFS Live Banner */}
        {liveMovies.length > 0 && (
          <View
            style={[
              styles.fdfsBanner,
              { backgroundColor: tokens.surface, borderColor: tokens.crimson },
            ]}
          >
            <View style={styles.fdfsTop}>
              <View style={styles.liveDotRow}>
                <View style={[styles.liveDot, { backgroundColor: tokens.crimson }]} />
                <Text style={[styles.liveTitle, { color: tokens.crimson }]}>
                  {t.home.fdfsBannerTitle}
                </Text>
              </View>
              <Text style={{ color: tokens.textMuted, fontSize: 11 }}>
                Spoiler Shield Active
              </Text>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10 }}>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                {liveMovies.map((m) => (
                  <TouchableOpacity
                    key={m.id}
                    onPress={() => router.push(`/live/${m.id}`)}
                    style={[
                      styles.fdfsChip,
                      { backgroundColor: tokens.surfaceElevated, borderColor: tokens.border },
                    ]}
                  >
                    <Text style={{ color: tokens.gold, fontSize: 11, fontWeight: '700' }}>
                      {m.tamilTitle}
                    </Text>
                    <Text style={{ color: tokens.text, fontSize: 14, fontWeight: '800' }}>
                      {m.title}
                    </Text>
                    <Text style={{ color: tokens.textMuted, fontSize: 11, marginTop: 4 }}>
                      {t.home.fdfsBannerCta} →
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>
        )}

        {/* Today's Quests Pulse */}
        <View style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: tokens.text }]}>
              {t.home.dailyQuestTitle}
            </Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/play')}>
              <Text style={{ color: tokens.gold, fontSize: 12, fontWeight: '700' }}>
                Play Arcade →
              </Text>
            </TouchableOpacity>
          </View>
          <View style={{ gap: 8, marginTop: 8 }}>
            {quests.map((q) => {
              const p = questProgress.find((item) => item.questId === q.id);
              const pct = Math.min(100, Math.round(((p?.progress ?? 0) / q.targetCount) * 100));
              return (
                <View key={q.id} style={[styles.questRow, { backgroundColor: tokens.surfaceElevated }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: tokens.text, fontSize: 13, fontWeight: '700' }}>
                      {q.title}
                    </Text>
                    <Text style={{ color: tokens.textMuted, fontSize: 11 }}>
                      {p?.progress ?? 0}/{q.targetCount} · +{q.xpReward} XP
                    </Text>
                  </View>
                  <View style={styles.questBarWrap}>
                    <View
                      style={[
                        styles.questBarFill,
                        { width: `${pct}%`, backgroundColor: p?.completed ? tokens.emerald : tokens.gold },
                      ]}
                    />
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Personalized Taste Recommendations */}
        <View style={{ gap: 10 }}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: tokens.text }]}>
              {t.home.forYouTitle}
            </Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/discover')}>
              <Text style={{ color: tokens.gold, fontSize: 12, fontWeight: '700' }}>See all</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              {recs.map((rec) => (
                <View key={rec.movie.id} style={{ width: 152 }}>
                  <PosterArt
                    movie={rec.movie}
                    width={152}
                    height={216}
                    onPress={() => router.push(`/movie/${rec.movie.id}`)}
                  />
                  <Text
                    style={{ color: tokens.textMuted, fontSize: 11, marginTop: 6 }}
                    numberOfLines={2}
                  >
                    {rec.reason}
                  </Text>
                </View>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Friends & Kollywood Activity Feed */}
        <View style={{ gap: 10 }}>
          <Text style={[styles.sectionTitle, { color: tokens.text }]}>
            {t.home.friendsFeedTitle}
          </Text>
          {activity.map((ev) => (
            <TouchableOpacity
              key={ev.id}
              activeOpacity={0.8}
              onPress={() => {
                if (ev.movieId) router.push(`/movie/${ev.movieId}`);
              }}
              style={[
                styles.activityItem,
                { backgroundColor: tokens.surface, borderColor: tokens.border },
              ]}
            >
              <View style={[styles.avatar, { backgroundColor: tokens.goldSoft }]}>
                <Text style={{ color: tokens.gold, fontWeight: '800', fontSize: 12 }}>
                  {ev.actorName.slice(0, 2).toUpperCase()}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: tokens.text, fontSize: 13 }}>
                  <Text style={{ fontWeight: '800' }}>{ev.actorName}</Text> {ev.summary}
                </Text>
                <Text style={{ color: tokens.textMuted, fontSize: 11, marginTop: 2 }}>
                  @{ev.actorHandle}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: SPACING.lg, gap: 18, paddingBottom: 36 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brand: { fontSize: 24, fontWeight: '900', letterSpacing: 0.4 },
  subtitle: { fontSize: 12, marginTop: 2 },
  headerActions: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: TOUCH_TARGET_MIN,
    height: TOUCH_TARGET_MIN,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  langRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  langChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADII.full,
    minHeight: 34,
    justifyContent: 'center',
  },
  card: { borderRadius: RADII.lg, borderWidth: 1, padding: 14 },
  cardTitle: { fontSize: 15, fontWeight: '800' },
  fdfsBanner: { borderRadius: RADII.lg, borderWidth: 1.5, padding: 14 },
  fdfsTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  liveDotRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  liveDot: { width: 8, height: 8, borderRadius: 4 },
  liveTitle: { fontSize: 13, fontWeight: '900', letterSpacing: 0.6 },
  fdfsChip: {
    width: 175,
    padding: 12,
    borderRadius: RADII.md,
    borderWidth: 1,
  },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: 16, fontWeight: '800' },
  questRow: {
    borderRadius: RADII.md,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  questBarWrap: {
    width: 72,
    height: 7,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
  },
  questBarFill: { height: '100%', borderRadius: 4 },
  activityItem: {
    flexDirection: 'row',
    gap: 10,
    padding: 12,
    borderRadius: RADII.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
