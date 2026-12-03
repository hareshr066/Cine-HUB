import React, { useCallback, useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import {
  canRevealLivePost,
  type IntervalPollChoice,
  type IntervalVote,
  type LivePost,
  type Movie,
  type ReactionEmojiType,
  type ShowPhase,
  type SpoilerTag,
  type TheatreCheckin,
  type VerdictForecast,
} from '@cine-hub/core';
import { SpoilerBlurBox } from '@/components/SpoilerBlurBox';
import { mobileRepo, triggerHaptic, useAppStore } from '@/store/useAppStore';
import { RADII, SPACING, TOUCH_TARGET_MIN } from '@cine-hub/ui';

const PHASES: ShowPhase[] = ['before_show', 'intro', 'interval', 'post_interval', 'climax', 'after_show'];
const REACTIONS: Array<{ id: ReactionEmojiType; label: string; emoji: string }> = [
  { id: 'mass', label: 'Mass', emoji: '🔥' },
  { id: 'goosebumps', label: 'Goosebumps', emoji: '⚡' },
  { id: 'emotional', label: 'Emotional', emoji: '🥹' },
  { id: 'boring', label: 'Boring', emoji: '😴' },
  { id: 'mokkai', label: 'Mokkai', emoji: '🫠' },
];

export default function LiveFdfsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, tokens, t, watchedMovieIds, toggleWatched, refreshUserState } = useAppStore();

  const [movie, setMovie] = useState<Movie | null>(null);
  const [posts, setPosts] = useState<LivePost[]>([]);
  const [forecast, setForecast] = useState<VerdictForecast | null>(null);
  const [votes, setVotes] = useState<IntervalVote[]>([]);
  const [checkins, setCheckins] = useState<TheatreCheckin[]>([]);
  const [phaseFilter, setPhaseFilter] = useState<ShowPhase | 'all'>('all');

  const [composeText, setComposeText] = useState('');
  const [composePhase, setComposePhase] = useState<ShowPhase>('interval');
  const [spoilerTag, setSpoilerTag] = useState<SpoilerTag>('spoiler_free');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [revealSoftenedIds, setRevealSoftenedIds] = useState<string[]>([]);

  const load = useCallback(async () => {
    if (!id) return;
    const [m, p, f, v, c] = await Promise.all([
      mobileRepo.getMovieById(id),
      mobileRepo.listLivePosts(id),
      mobileRepo.getVerdictForecast(id),
      mobileRepo.listIntervalVotes(id),
      mobileRepo.listTheatreCheckins(id),
    ]);
    setMovie(m);
    setPosts(p);
    setForecast(f);
    setVotes(v);
    setCheckins(c);
  }, [id]);

  useEffect(() => {
    void load();
    if (!id) return;
    return mobileRepo.subscribeToMovieFeed(id, () => {
      void load();
    });
  }, [id, load]);

  const hasWatched = id ? watchedMovieIds.includes(id) : false;

  const handlePost = async () => {
    if (!id || !composeText.trim()) return;
    const res = await mobileRepo.createLivePost({
      movieId: id,
      phase: composePhase,
      momentTag: composePhase === 'interval' ? 'interval_block' : composePhase === 'climax' ? 'climax' : 'general',
      authorSpoilerTag: spoilerTag,
      text: composeText,
      starRating: 4.5,
    });
    setFeedback(res.message);
    if (!res.blocked) {
      setComposeText('');
      await triggerHaptic('success');
      await refreshUserState();
      await load();
    }
  };

  const visiblePosts = posts
    .filter((p) => p.moderation.action !== 'block')
    .filter((p) => (p.moderation.action === 'hide' ? p.userId === user?.id : true))
    .filter((p) => (phaseFilter === 'all' ? true : p.phase === phaseFilter))
    .slice(0, 25);

  return (
    <ScrollView style={{ backgroundColor: tokens.bg }} contentContainerStyle={styles.scroll}>
      {/* Live Header + Watched Gate */}
      <View style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.crimson, gap: 10 }]}>
        <Text style={{ color: tokens.crimson, fontWeight: '900', fontSize: 12 }}>
          🔴 LIVE FDFS MODE · {movie?.tamilTitle}
        </Text>
        <Text style={{ color: tokens.text, fontWeight: '900', fontSize: 22 }}>{movie?.title}</Text>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          <TouchableOpacity
            onPress={() => id && void toggleWatched(id)}
            style={[styles.btn, { backgroundColor: hasWatched ? tokens.emerald : tokens.gold }]}
          >
            <Text style={{ color: '#000', fontWeight: '900', fontSize: 12 }}>
              {hasWatched ? "I've watched it ✓" : "Mark as watched"}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => id && void mobileRepo.simulateLiveReaction(id)}
            style={[styles.btn, { backgroundColor: tokens.surfaceElevated }]}
          >
            <Text style={{ color: tokens.gold, fontWeight: '800', fontSize: 12 }}>
              ⚡ Simulate Release Day
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Verdict Forecast */}
      {forecast && (
        <View style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.border, gap: 8 }]}>
          <View style={styles.rowBetween}>
            <Text style={{ color: tokens.text, fontWeight: '800', fontSize: 15 }}>
              Verdict Forecast: <Text style={{ color: tokens.gold }}>{forecast.verdict}</Text>
            </Text>
            <Text style={{ color: tokens.gold, fontWeight: '800', fontSize: 13 }}>
              {forecast.confidence}% conf.
            </Text>
          </View>
          <View style={styles.barBg}>
            <View style={[styles.barFill, { width: `${forecast.confidence}%`, backgroundColor: tokens.gold }]} />
          </View>
          <Text style={{ color: tokens.gold, fontSize: 11 }}>{forecast.disclaimer}</Text>
          {forecast.explanation.slice(0, 3).map((ex, i) => (
            <Text key={i} style={{ color: tokens.textMuted, fontSize: 11 }}>
              • {ex}
            </Text>
          ))}
        </View>
      )}

      {/* Interval Bang Poll + City Theatre Check-in */}
      <View style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.border, gap: 8 }]}>
        <Text style={{ color: tokens.text, fontWeight: '800', fontSize: 14 }}>
          Interval Bang Poll ({votes.length} votes)
        </Text>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {(['mass', 'good', 'average', 'boring'] as IntervalPollChoice[]).map((c) => (
            <TouchableOpacity
              key={c}
              onPress={() => id && void mobileRepo.voteIntervalPoll(id, c).then(load)}
              style={[styles.pollBtn, { backgroundColor: tokens.surfaceElevated }]}
            >
              <Text style={{ color: tokens.text, fontSize: 11, fontWeight: '700' }}>
                {c.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity
          onPress={() =>
            id &&
            void mobileRepo
              .checkInTheatre(id, 'Rohini Silver Screens', user?.city ?? 'Chennai', '4:00 AM FDFS')
              .then(load)
          }
          style={[styles.btn, { backgroundColor: tokens.goldSoft }]}
        >
          <Text style={{ color: tokens.gold, fontWeight: '800', fontSize: 12 }}>
            📍 Check in at Theatre ({checkins.length} fans · City-level only)
          </Text>
        </TouchableOpacity>
      </View>

      {/* Post Composer */}
      <View style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.border, gap: 8 }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {PHASES.map((p) => (
              <TouchableOpacity
                key={p}
                onPress={() => setComposePhase(p)}
                style={[
                  styles.chip,
                  { backgroundColor: composePhase === p ? tokens.gold : tokens.surfaceElevated },
                ]}
              >
                <Text style={{ color: composePhase === p ? '#000' : tokens.textMuted, fontSize: 11, fontWeight: '700' }}>
                  {t.phases[p]}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity
            onPress={() => setSpoilerTag('spoiler_free')}
            style={[styles.chip, { backgroundColor: spoilerTag === 'spoiler_free' ? tokens.emerald : tokens.surfaceElevated }]}
          >
            <Text style={{ color: spoilerTag === 'spoiler_free' ? '#000' : tokens.textMuted, fontSize: 11, fontWeight: '700' }}>
              Spoiler-Free
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setSpoilerTag('contains_spoilers')}
            style={[styles.chip, { backgroundColor: spoilerTag === 'contains_spoilers' ? tokens.gold : tokens.surfaceElevated }]}
          >
            <Text style={{ color: spoilerTag === 'contains_spoilers' ? '#000' : tokens.textMuted, fontSize: 11, fontWeight: '700' }}>
              Contains Spoilers
            </Text>
          </TouchableOpacity>
        </View>
        <TextInput
          value={composeText}
          onChangeText={setComposeText}
          placeholder="Drop FDFS reaction (Tamil / English / Tanglish)..."
          placeholderTextColor={tokens.textMuted}
          style={[styles.input, { backgroundColor: tokens.surfaceElevated, borderColor: tokens.border, color: tokens.text }]}
        />
        {feedback && <Text style={{ color: tokens.gold, fontSize: 12 }}>{feedback}</Text>}
        <TouchableOpacity onPress={() => void handlePost()} style={[styles.btn, { backgroundColor: tokens.gold }]}>
          <Text style={{ color: '#000', fontWeight: '900', fontSize: 13 }}>Post Live Reaction</Text>
        </TouchableOpacity>
      </View>

      {/* Phase Filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {(['all', ...PHASES] as const).map((p) => (
            <TouchableOpacity
              key={p}
              onPress={() => setPhaseFilter(p)}
              style={[
                styles.chip,
                { backgroundColor: phaseFilter === p ? tokens.gold : tokens.surfaceElevated },
              ]}
            >
              <Text style={{ color: phaseFilter === p ? '#000' : tokens.textMuted, fontSize: 11, fontWeight: '700' }}>
                {p === 'all' ? 'All Phases' : t.phases[p]}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Live Thread */}
      {visiblePosts.map((post) => {
        const revealed = canRevealLivePost(post, hasWatched, user?.id);
        const softened = post.moderation.action === 'soften' && !revealSoftenedIds.includes(post.id);
        return (
          <View key={post.id} style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.border, gap: 8 }]}>
            <View style={styles.rowBetween}>
              <Text style={{ color: tokens.text, fontWeight: '800', fontSize: 12 }}>
                {post.authorName} · {t.phases[post.phase]}
              </Text>
              <Text style={{ color: tokens.gold, fontSize: 10, fontWeight: '700' }}>
                {post.effectiveSpoilerTag === 'contains_spoilers' ? '⚠️ SPOILER' : '✓ SAFE'}
              </Text>
            </View>
            {softened ? (
              <TouchableOpacity
                onPress={() => setRevealSoftenedIds((prev) => [...prev, post.id])}
                style={[styles.chip, { backgroundColor: tokens.surfaceElevated }]}
              >
                <Text style={{ color: tokens.gold, fontSize: 12 }}>
                  Mild fan-war heat · Tap “Show anyway”
                </Text>
              </TouchableOpacity>
            ) : (
              <SpoilerBlurBox
                revealed={revealed}
                text={post.text}
                autoTagged={post.autoRetaggedSpoiler}
                onUnlock={() => id && void toggleWatched(id)}
              />
            )}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {REACTIONS.map((r) => (
                <TouchableOpacity
                  key={r.id}
                  onPress={() => void mobileRepo.toggleLiveReaction(post.id, r.id).then(load)}
                  style={[styles.chip, { backgroundColor: tokens.surfaceElevated }]}
                >
                  <Text style={{ color: tokens.textMuted, fontSize: 11 }}>
                    {r.emoji} {post.reactions[r.id] ?? 0}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: SPACING.lg, gap: 12, paddingBottom: 40 },
  card: { borderRadius: RADII.lg, borderWidth: 1, padding: 14 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  btn: { minHeight: TOUCH_TARGET_MIN - 4, paddingHorizontal: 14, borderRadius: RADII.md, alignItems: 'center', justifyContent: 'center' },
  barBg: { height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.1)', overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },
  pollBtn: { flex: 1, minHeight: 36, borderRadius: RADII.md, alignItems: 'center', justifyContent: 'center' },
  chip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: RADII.full },
  input: { borderRadius: RADII.md, borderWidth: 1, paddingHorizontal: 12, minHeight: TOUCH_TARGET_MIN, fontSize: 13 },
});
