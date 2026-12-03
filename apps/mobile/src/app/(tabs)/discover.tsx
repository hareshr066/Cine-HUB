import React, { useEffect, useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { Ionicons } from '@expo/vector-icons';
import {
  pickMoviesForGroup,
  searchMoviesTamilAndTanglish,
  type DiaryEntry,
  type Movie,
  type MovieList,
  type User,
} from '@cine-hub/core';
import { PosterArt } from '@/components/PosterArt';
import { mobileRepo, useAppStore } from '@/store/useAppStore';
import { RADII, SPACING, TOUCH_TARGET_MIN } from '@cine-hub/ui';

const FILTERS = ['All', 'Mass', 'Feel-good', 'Thriller', 'Underrated', '1990s', '2020s', 'Pongal'] as const;

export default function DiscoverTabScreen() {
  const router = useRouter();
  const { tokens, t, dataRevision } = useAppStore();
  const [query, setQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<(typeof FILTERS)[number]>('All');
  const [movies, setMovies] = useState<Movie[]>([]);
  const [lists, setLists] = useState<MovieList[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [diary, setDiary] = useState<DiaryEntry[]>([]);
  const [selectedFriends, setSelectedFriends] = useState<string[]>(['user-karthik', 'user-divya']);

  useEffect(() => {
    let active = true;
    async function load() {
      const [m, l, u, d] = await Promise.all([
        mobileRepo.listMovies(),
        mobileRepo.listMovieLists(),
        mobileRepo.listUsers(),
        mobileRepo.listDiaryEntries(),
      ]);
      if (!active) return;
      setMovies(m);
      setLists(l);
      setUsers(u.filter((x) => !x.isFlaggedSuspicious).slice(0, 6));
      setDiary(d);
    }
    void load();
    return () => {
      active = false;
    };
  }, [dataRevision]);

  const filteredMovies = useMemo(() => {
    const searched = searchMoviesTamilAndTanglish(movies, query);
    if (selectedFilter === 'All') return searched;
    if (selectedFilter === 'Pongal') return searched.filter((m) => m.isPongalRelease);
    if (selectedFilter === '1990s' || selectedFilter === '2020s') {
      return searched.filter((m) => m.decade === selectedFilter);
    }
    return searched.filter((m) =>
      m.moodTags.includes(selectedFilter as Movie['moodTags'][number])
    );
  }, [movies, query, selectedFilter]);

  const groupPicks = useMemo(() => {
    const chosen = users.filter((u) => selectedFriends.includes(u.id));
    return pickMoviesForGroup({ users: chosen, movies, diaryEntries: diary, limit: 3 });
  }, [users, selectedFriends, movies, diary]);

  const toggleFriend = (id: string) => {
    setSelectedFriends((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((x) => x !== id)
          : prev
        : prev.length < 5
          ? [...prev, id]
          : prev
    );
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: tokens.bg }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.heading, { color: tokens.text }]}>{t.tabs.discover}</Text>

        {/* Tamil & Tanglish Search */}
        <View
          style={[
            styles.searchBox,
            { backgroundColor: tokens.surface, borderColor: tokens.border },
          ]}
        >
          <Ionicons name="search" size={18} color={tokens.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t.discover.searchPlaceholder}
            placeholderTextColor={tokens.textMuted}
            style={[styles.searchInput, { color: tokens.text }]}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={18} color={tokens.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        {/* Mood / Decade Filter Chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {FILTERS.map((f) => (
              <TouchableOpacity
                key={f}
                onPress={() => setSelectedFilter(f)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: selectedFilter === f ? tokens.gold : tokens.surfaceElevated,
                  },
                ]}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '700',
                    color: selectedFilter === f ? '#000' : tokens.textMuted,
                  }}
                >
                  {f}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        {/* FlashList Catalog Grid */}
        <View style={{ height: 260 }}>
          <Text style={[styles.sectionTitle, { color: tokens.text, marginBottom: 8 }]}>
            Tamil Cinema Catalog ({filteredMovies.length})
          </Text>
          <FlashList
            data={filteredMovies}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.id}
            ItemSeparatorComponent={() => <View style={{ width: 12 }} />}
            renderItem={({ item }) => (
              <PosterArt
                movie={item}
                width={142}
                height={208}
                onPress={() => router.push(`/movie/${item.id}`)}
              />
            )}
          />
        </View>

        {/* Movie Night Picker (2-5 friends) */}
        <View style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
          <Text style={[styles.sectionTitle, { color: tokens.gold }]}>
            🍿 {t.discover.movieNightPicker} (2–5 friends)
          </Text>
          <Text style={{ color: tokens.textMuted, fontSize: 12, marginTop: 2 }}>
            Pick friends to find Tamil films nobody in the group has watched yet:
          </Text>
          <View style={styles.friendWrap}>
            {users.map((u) => {
              const active = selectedFriends.includes(u.id);
              return (
                <TouchableOpacity
                  key={u.id}
                  onPress={() => toggleFriend(u.id)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? tokens.goldSoft : tokens.surfaceElevated,
                      borderWidth: 1,
                      borderColor: active ? tokens.gold : tokens.border,
                    },
                  ]}
                >
                  <Text style={{ color: active ? tokens.gold : tokens.textMuted, fontSize: 12, fontWeight: '700' }}>
                    {u.displayName.split(' ')[0]}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <View style={{ gap: 8, marginTop: 10 }}>
            {groupPicks.map((p) => (
              <TouchableOpacity
                key={p.movie.id}
                onPress={() => router.push(`/movie/${p.movie.id}`)}
                style={[styles.pickRow, { backgroundColor: tokens.surfaceElevated }]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={{ color: tokens.text, fontWeight: '800', fontSize: 13 }}>
                    {p.movie.title} ({p.movie.year})
                  </Text>
                  <Text style={{ color: tokens.textMuted, fontSize: 11 }}>{p.reason}</Text>
                </View>
                <Text style={{ color: tokens.gold, fontWeight: '800', fontSize: 12 }}>
                  {p.groupScore} pts
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Editorial Lists */}
        <View style={{ gap: 10 }}>
          <Text style={[styles.sectionTitle, { color: tokens.text }]}>
            {t.discover.editorialLists}
          </Text>
          {lists.map((lst) => (
            <TouchableOpacity
              key={lst.id}
              onPress={() => {
                const first = lst.items[0]?.movieId;
                if (first) router.push(`/movie/${first}`);
              }}
              style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.border }]}
            >
              <Text style={{ color: tokens.gold, fontSize: 11, fontWeight: '700' }}>
                {lst.isEditorial ? 'EDITORIAL LIST' : 'FAN LIST'} · {lst.items.length} FILMS
              </Text>
              <Text style={{ color: tokens.text, fontSize: 15, fontWeight: '800', marginTop: 2 }}>
                {lst.title}
              </Text>
              <Text style={{ color: tokens.textMuted, fontSize: 12, marginTop: 4 }}>
                {lst.description}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: SPACING.lg, gap: 16, paddingBottom: 36 },
  heading: { fontSize: 22, fontWeight: '900' },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    borderRadius: RADII.md,
    borderWidth: 1,
    minHeight: TOUCH_TARGET_MIN,
  },
  searchInput: { flex: 1, fontSize: 14 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADII.full,
    minHeight: 34,
    justifyContent: 'center',
  },
  sectionTitle: { fontSize: 16, fontWeight: '800' },
  card: { borderRadius: RADII.lg, borderWidth: 1, padding: 14 },
  friendWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  pickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: RADII.md,
    gap: 10,
  },
});
