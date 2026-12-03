import {
  DEFAULT_LEXICON,
  advanceQuestProgress,
  computeCineWrapped,
  computeLevelFromXp,
  computeTasteMatch,
  computeVerdictForecast,
  detectBrigading,
  getIstDateString,
  moderateText,
  recommendMoviesForUser,
  resolvePostSpoilerTag,
  updateStreakForIstActivity,
  type ActivityEvent,
  type AnalyticsEvent,
  type AppLocale,
  type AppNotification,
  type BrigadeAlert,
  type CineWrappedSummary,
  type DailyPuzzle,
  type DiaryEntry,
  type FanClub,
  type FollowRelation,
  type ForecastSnapshot,
  type GameSession,
  type GameSlug,
  type IntervalPollChoice,
  type IntervalVote,
  type InviteRecord,
  type LexiconEntry,
  type LivePost,
  type LiveReply,
  type Movie,
  type MovieCredit,
  type MovieList,
  type Person,
  type Prediction,
  type Quest,
  type QuizQuestion,
  type ReactionEmojiType,
  type ReportAppeal,
  type ReviewComment,
  type TasteMatch,
  type TasteProfile,
  type TheatreCheckin,
  type User,
  type UserQuestProgress,
  type VerdictForecast,
  type VerdictLabel,
} from '@cine-hub/core';
import type {
  AnalyticsTracker,
  CineHubRepository,
  CreateDiaryInput,
  CreateLivePostInput,
  StorageAdapter,
} from './repository';
import { CachedTmdbProvider } from './tmdb';
import { SEED_CREDITS, SEED_MOVIES, SEED_PEOPLE } from './seed/moviesAndPeople';
import {
  SEED_DAILY_PUZZLES,
  SEED_FAN_CLUBS,
  SEED_QUESTS,
  SEED_QUIZ_QUESTIONS,
} from './seed/quizzesAndPuzzles';
import {
  SEED_ACTIVITY,
  SEED_CHECKINS,
  SEED_DIARY_ENTRIES,
  SEED_FOLLOWS,
  SEED_INTERVAL_VOTES,
  SEED_INVITES,
  SEED_LISTS,
  SEED_LIVE_POSTS,
  SEED_LIVE_REPLIES,
  SEED_PREDICTIONS,
  SEED_REPORTS,
  SEED_USERS,
} from './seed/activityAndFdfs';

const STORAGE_KEY = 'cine_hub_v2_state';

export class MemoryStorageAdapter implements StorageAdapter {
  private map = new Map<string, string>();
  getItem(key: string) {
    return this.map.get(key) ?? null;
  }
  setItem(key: string, val: string) {
    this.map.set(key, val);
  }
  removeItem(key: string) {
    this.map.delete(key);
  }
}

export class InMemoryAnalyticsTracker implements AnalyticsTracker {
  private events: AnalyticsEvent[] = [];
  track(event: Omit<AnalyticsEvent, 'timestamp'>) {
    this.events.unshift({ ...event, timestamp: new Date().toISOString() });
    if (this.events.length > 200) this.events.length = 200;
  }
  getRecentEvents() {
    return [...this.events];
  }
}

interface MockState {
  currentUserId: string | null;
  users: User[];
  diaryEntries: DiaryEntry[];
  offlineQueue: CreateDiaryInput[];
  reviewComments: ReviewComment[];
  watchlistByUser: Record<string, string[]>;
  watchedByUser: Record<string, string[]>;
  lists: MovieList[];
  follows: FollowRelation[];
  activity: ActivityEvent[];
  quizQuestions: QuizQuestion[];
  gameSessions: GameSession[];
  questProgress: UserQuestProgress[];
  livePosts: LivePost[];
  liveReplies: LiveReply[];
  intervalVotes: IntervalVote[];
  checkins: TheatreCheckin[];
  fanClubs: FanClub[];
  invites: InviteRecord[];
  predictions: Prediction[];
  reports: ReportAppeal[];
  lexicon: LexiconEntry[];
  notifications: AppNotification[];
  forecastHistory: Record<string, ForecastSnapshot[]>;
}

const SIMULATED_FDFS = [
  { text: 'Live from Rohini FDFS! Interval block applause still ringing!! Semma mass 🔥', phase: 'interval' as const, momentTag: 'interval_block' as const, rating: 5, positive: true },
  { text: 'திரையரங்கம் முழுக்க விசில் சத்தம்! பின்னணி இசை அருமை!', phase: 'post_interval' as const, momentTag: 'bgm' as const, rating: 5, positive: true },
  { text: 'Climax stunt sequence pure goosebumps! Worth waking up at 3:30 AM.', phase: 'climax' as const, momentTag: 'climax' as const, rating: 5, positive: true },
  { text: 'Second half konjam pacing dip aachu, climax brings the roof down.', phase: 'after_show' as const, momentTag: 'climax' as const, rating: 4, positive: true },
];

export class MockCineHubRepository implements CineHubRepository {
  readonly mode: 'mock' | 'supabase' = 'mock';
  private storage: StorageAdapter;
  private analytics: AnalyticsTracker;
  private tmdb: CachedTmdbProvider;
  private state: MockState;
  private listeners = new Map<string, Set<() => void>>();
  private hydrated = false;
  private simCount = 0;

  constructor(options?: {
    storage?: StorageAdapter;
    analytics?: AnalyticsTracker;
    tmdbApiKey?: string;
  }) {
    this.storage = options?.storage ?? new MemoryStorageAdapter();
    this.analytics = options?.analytics ?? new InMemoryAnalyticsTracker();
    this.tmdb = new CachedTmdbProvider(options?.tmdbApiKey);
    this.state = this.buildInitialState();
  }

  private buildInitialState(): MockState {
    const watchedByUser: Record<string, string[]> = {};
    for (const d of SEED_DIARY_ENTRIES) {
      watchedByUser[d.userId] = watchedByUser[d.userId] ?? [];
      if (!watchedByUser[d.userId].includes(d.movieId)) {
        watchedByUser[d.userId].push(d.movieId);
      }
    }

    const baseTime = new Date('2026-12-03T11:30:00+05:30').getTime();
    const forecastHistory: Record<string, ForecastSnapshot[]> = {};
    for (const m of SEED_MOVIES.slice(0, 5)) {
      const f = computeVerdictForecast({
        movieId: m.id,
        posts: SEED_LIVE_POSTS,
        intervalVotes: SEED_INTERVAL_VOTES,
      });
      forecastHistory[m.id] = [
        { movieId: m.id, timestamp: new Date(baseTime - 7200_000).toISOString(), verdict: f.verdict, confidence: Math.max(25, f.confidence - 16), score: Math.max(20, f.score - 5) },
        { movieId: m.id, timestamp: new Date(baseTime).toISOString(), verdict: f.verdict, confidence: f.confidence, score: f.score },
      ];
    }

    return {
      currentUserId: 'user-karthik',
      users: SEED_USERS.map((u) => ({ ...u, badges: [...u.badges] })),
      diaryEntries: [...SEED_DIARY_ENTRIES],
      offlineQueue: [],
      reviewComments: [],
      watchlistByUser: {
        'user-karthik': ['vetri-mugam', 'idhayam-2099', 'kaalai-vaasal', 'pamban-bridge'],
      },
      watchedByUser,
      lists: SEED_LISTS.map((l) => ({ ...l, items: [...l.items] })),
      follows: [...SEED_FOLLOWS],
      activity: [...SEED_ACTIVITY],
      quizQuestions: [...SEED_QUIZ_QUESTIONS],
      gameSessions: [],
      questProgress: [
        { questId: 'q-daily-1', userId: 'user-karthik', progress: 0, completed: false, claimed: false, periodKey: getIstDateString() },
        { questId: 'q-daily-2', userId: 'user-karthik', progress: 0, completed: false, claimed: false, periodKey: getIstDateString() },
      ],
      livePosts: SEED_LIVE_POSTS.map((p) => ({ ...p, reactions: { ...p.reactions } })),
      liveReplies: [...SEED_LIVE_REPLIES],
      intervalVotes: [...SEED_INTERVAL_VOTES],
      checkins: [...SEED_CHECKINS],
      fanClubs: SEED_FAN_CLUBS.map((c) => ({ ...c })),
      invites: [...SEED_INVITES],
      predictions: [...SEED_PREDICTIONS],
      reports: [...SEED_REPORTS],
      lexicon: [...DEFAULT_LEXICON],
      notifications: [
        {
          id: 'notif-1',
          userId: 'user-karthik',
          title: 'Vetri Mugam FDFS Live Now!',
          body: '4AM shows are buzzing! Spoiler Shield is active until you mark watched.',
          type: 'release',
          read: false,
          createdAt: '2026-12-03T04:00:00+05:30',
        },
        {
          id: 'notif-2',
          userId: 'user-karthik',
          title: 'Daily Cine-dle Ready',
          body: 'Keep your 6-day streak alive — 1 more day unlocks a Streak Freeze!',
          type: 'streak',
          read: false,
          createdAt: '2026-12-03T08:00:00+05:30',
        },
      ],
      forecastHistory,
    };
  }

  private async ensureHydrated() {
    if (this.hydrated) return;
    this.hydrated = true;
    try {
      const raw = await this.storage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as MockState;
        if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.diaryEntries)) {
          this.state = parsed;
        }
      }
    } catch {
      // Safe fallback
    }
  }

  private async persist() {
    try {
      await this.storage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // Ignore storage errors
    }
  }

  private notify(topic: string) {
    this.listeners.get(topic)?.forEach((cb) => cb());
    this.listeners.get('*')?.forEach((cb) => cb());
  }

  private awardXpAndQuest(
    user: User,
    xpDelta: number,
    actionType?: Quest['actionType']
  ) {
    user.xp += xpDelta;
    const lvl = computeLevelFromXp(user.xp);
    user.level = lvl.level;
    user.levelTitle = lvl.title;

    const streakRes = updateStreakForIstActivity(user);
    user.streakDays = streakRes.streakDays;
    user.longestStreak = streakRes.longestStreak;
    user.streakFreezes = streakRes.streakFreezes;
    user.lastActiveIstDate = streakRes.lastActiveIstDate;

    if (streakRes.milestoneHit === 7 && !user.badges.includes('streak_7')) {
      user.badges.push('streak_7');
    }

    if (actionType) {
      const istToday = getIstDateString();
      const daily = advanceQuestProgress(
        SEED_QUESTS.filter((q) => q.cadence === 'daily'),
        this.state.questProgress,
        user.id,
        actionType,
        istToday
      );
      this.state.questProgress = daily.updated;
      for (const completed of daily.newlyCompleted) {
        this.state.notifications.unshift({
          id: `notif-q-${Date.now()}`,
          userId: user.id,
          title: `Quest Ready: ${completed.title}`,
          body: `Open Play to claim your +${completed.xpReward} XP quest chest!`,
          type: 'quest',
          read: false,
          createdAt: new Date().toISOString(),
        });
      }
    }
  }

  async getCurrentUser(): Promise<User | null> {
    await this.ensureHydrated();
    if (!this.state.currentUserId) return null;
    return this.state.users.find((u) => u.id === this.state.currentUserId) ?? null;
  }

  async signInDemo(userIdOrHandle: string, displayName?: string, city?: string): Promise<User> {
    await this.ensureHydrated();
    const existing = this.state.users.find(
      (u) => u.id === userIdOrHandle || u.handle.toLowerCase() === userIdOrHandle.toLowerCase()
    );
    if (existing) {
      this.state.currentUserId = existing.id;
      await this.persist();
      this.notify('*');
      return existing;
    }

    const clean = userIdOrHandle.toLowerCase().replace(/[^a-z0-9_]/g, '_').slice(0, 20) || 'fan_new';
    const user: User = {
      id: `user-${Date.now()}`,
      handle: clean,
      displayName: displayName?.trim() || clean,
      bio: 'New Kollywood diary fan',
      avatarColor: '#F5B942',
      city: city?.trim() || 'Chennai',
      locale: 'en',
      safeMode: false,
      createdAt: new Date().toISOString(),
      trustScore: 0.45,
      role: 'fan',
      xp: 0,
      level: 1,
      levelTitle: 'Ticket Collector',
      streakDays: 0,
      longestStreak: 0,
      streakFreezes: 0,
      lastActiveIstDate: null,
      favoriteFourMovieIds: [],
      tasteProfile: { favoriteActors: [], favoriteDirectors: [], favoriteGenres: [], favoriteEras: [] },
      badges: [],
      referralCode: clean.toUpperCase().slice(0, 10),
      points: 0,
      onboardingCompleted: false,
    };
    this.state.users.push(user);
    this.state.currentUserId = user.id;
    await this.persist();
    this.notify('*');
    return user;
  }

  async signOut(): Promise<void> {
    await this.ensureHydrated();
    this.state.currentUserId = null;
    await this.persist();
    this.notify('*');
  }

  async listUsers(): Promise<User[]> {
    await this.ensureHydrated();
    return [...this.state.users];
  }

  async completeOnboarding(input: {
    locale: AppLocale;
    tasteProfile: TasteProfile;
    quickRatings: Array<{ movieId: string; rating: number }>;
  }): Promise<User> {
    await this.ensureHydrated();
    const user = (await this.getCurrentUser()) ?? this.state.users[0];
    user.locale = input.locale;
    user.tasteProfile = input.tasteProfile;
    user.onboardingCompleted = true;
    if (!user.badges.includes('welcome_kollywood')) {
      user.badges.push('welcome_kollywood');
    }

    const today = getIstDateString();
    for (const qr of input.quickRatings) {
      this.state.diaryEntries.unshift({
        id: `diary-onb-${Date.now()}-${qr.movieId}`,
        userId: user.id,
        movieId: qr.movieId,
        watchedDate: today,
        rating: qr.rating,
        liked: qr.rating >= 4,
        rewatch: false,
        medium: 'ott',
        tags: ['onboarding'],
        containsSpoilers: false,
        likesCount: 0,
        likedByUserIds: [],
        createdAt: new Date().toISOString(),
      });
      this.state.watchedByUser[user.id] = Array.from(
        new Set([...(this.state.watchedByUser[user.id] ?? []), qr.movieId])
      );
    }

    this.awardXpAndQuest(user, 100);
    this.analytics.track({ name: 'onboarding_completed', userId: user.id, props: { ratedCount: input.quickRatings.length } });
    await this.persist();
    this.notify('*');
    return { ...user };
  }

  async updatePreferences(
    patch: Partial<Pick<User, 'locale' | 'safeMode' | 'city' | 'bio' | 'favoriteFourMovieIds'>>
  ): Promise<User | null> {
    await this.ensureHydrated();
    const user = await this.getCurrentUser();
    if (!user) return null;
    Object.assign(user, patch);
    await this.persist();
    this.notify('*');
    return { ...user };
  }

  async exportUserData(): Promise<string> {
    await this.ensureHydrated();
    const user = await this.getCurrentUser();
    if (!user) return '{}';
    const payload = {
      exportedAt: new Date().toISOString(),
      user,
      diaryEntries: this.state.diaryEntries.filter((d) => d.userId === user.id),
      watchlist: this.state.watchlistByUser[user.id] ?? [],
      lists: this.state.lists.filter((l) => l.ownerUserId === user.id),
      gameSessions: this.state.gameSessions.filter((g) => g.userId === user.id),
    };
    return JSON.stringify(payload, null, 2);
  }

  async deleteAccount(): Promise<void> {
    await this.ensureHydrated();
    const user = await this.getCurrentUser();
    if (!user) return;
    this.state.users = this.state.users.filter((u) => u.id !== user.id);
    this.state.diaryEntries = this.state.diaryEntries.filter((d) => d.userId !== user.id);
    this.state.livePosts = this.state.livePosts.filter((p) => p.userId !== user.id);
    this.state.currentUserId = null;
    await this.persist();
    this.notify('*');
  }

  async listMovies(): Promise<Movie[]> {
    await this.ensureHydrated();
    return this.tmdb.fetchTamilCatalog(SEED_MOVIES);
  }

  async getMovieById(id: string): Promise<Movie | null> {
    const movies = await this.listMovies();
    return movies.find((m) => m.id === id || m.slug === id) ?? null;
  }

  async listPeople(): Promise<Person[]> {
    return SEED_PEOPLE;
  }

  async listCredits(): Promise<MovieCredit[]> {
    return SEED_CREDITS;
  }

  async getRecommendations(userId: string) {
    await this.ensureHydrated();
    const user = this.state.users.find((u) => u.id === userId) ?? this.state.users[0];
    const movies = await this.listMovies();
    return recommendMoviesForUser({
      user,
      movies,
      diaryEntries: this.state.diaryEntries,
      limit: 10,
    });
  }

  async listDiaryEntries(filters?: { userId?: string; movieId?: string }): Promise<DiaryEntry[]> {
    await this.ensureHydrated();
    return this.state.diaryEntries.filter((d) => {
      if (filters?.userId && d.userId !== filters.userId) return false;
      if (filters?.movieId && d.movieId !== filters.movieId) return false;
      return true;
    });
  }

  async addDiaryEntry(input: CreateDiaryInput) {
    await this.ensureHydrated();
    const user = (await this.getCurrentUser()) ?? this.state.users[0];
    const mod = input.reviewText
      ? moderateText(input.reviewText, this.state.lexicon, { safeMode: user.safeMode })
      : undefined;

    if (input.offlineSimulated) {
      this.state.offlineQueue.push(input);
    }

    const spoilerRes = input.reviewText
      ? resolvePostSpoilerTag(input.containsSpoilers ? 'contains_spoilers' : 'spoiler_free', input.reviewText)
      : { effectiveTag: input.containsSpoilers ? 'contains_spoilers' : 'spoiler_free', autoRetagged: false };

    const entry: DiaryEntry = {
      id: `diary-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      userId: user.id,
      movieId: input.movieId,
      watchedDate: input.watchedDate || getIstDateString(),
      rating: input.rating,
      liked: Boolean(input.liked),
      rewatch: Boolean(input.rewatch),
      medium: input.medium,
      theatreOrPlatform: input.theatreOrPlatform,
      companions: input.companions ?? [],
      tags: input.tags ?? [],
      reviewText: mod?.action === 'block' ? undefined : input.reviewText?.trim(),
      containsSpoilers: spoilerRes.effectiveTag === 'contains_spoilers',
      autoRetaggedSpoiler: spoilerRes.autoRetagged,
      moderation: mod,
      likesCount: 0,
      likedByUserIds: [],
      pendingSync: Boolean(input.offlineSimulated),
      createdAt: new Date().toISOString(),
    };

    this.state.diaryEntries.unshift(entry);
    this.state.watchedByUser[user.id] = Array.from(
      new Set([...(this.state.watchedByUser[user.id] ?? []), input.movieId])
    );

    const movie = SEED_MOVIES.find((m) => m.id === input.movieId);
    this.state.activity.unshift({
      id: `act-${Date.now()}`,
      actorUserId: user.id,
      actorName: user.displayName,
      actorHandle: user.handle,
      type: entry.reviewText ? 'review' : 'diary_log',
      movieId: input.movieId,
      summary: `logged ${movie?.title ?? input.movieId}${entry.rating ? ` (${entry.rating}★)` : ''} · ${entry.medium.toUpperCase()}`,
      createdAt: new Date().toISOString(),
    });

    const xpAwarded = entry.reviewText ? 40 : 25;
    this.awardXpAndQuest(user, xpAwarded, 'log_movie');
    if (entry.reviewText) this.awardXpAndQuest(user, 0, 'write_review');

    this.analytics.track({ name: 'diary_logged', userId: user.id, props: { movieId: input.movieId, offline: Boolean(input.offlineSimulated) } });
    await this.persist();
    this.notify('*');
    return { entry, xpAwarded, queuedOffline: Boolean(input.offlineSimulated) };
  }

  async getOfflineQueueCount(): Promise<number> {
    await this.ensureHydrated();
    return this.state.offlineQueue.length;
  }

  async syncOfflineQueue(): Promise<number> {
    await this.ensureHydrated();
    const count = this.state.offlineQueue.length;
    this.state.offlineQueue = [];
    for (const d of this.state.diaryEntries) {
      if (d.pendingSync) d.pendingSync = false;
    }
    await this.persist();
    this.notify('*');
    return count;
  }

  async toggleDiaryLike(entryId: string): Promise<DiaryEntry | null> {
    await this.ensureHydrated();
    const user = await this.getCurrentUser();
    const uid = user?.id ?? 'guest';
    const entry = this.state.diaryEntries.find((d) => d.id === entryId);
    if (!entry) return null;
    const set = new Set(entry.likedByUserIds);
    if (set.has(uid)) {
      set.delete(uid);
      entry.likesCount = Math.max(0, entry.likesCount - 1);
    } else {
      set.add(uid);
      entry.likesCount += 1;
    }
    entry.likedByUserIds = Array.from(set);
    await this.persist();
    return { ...entry };
  }

  async listReviewComments(diaryEntryId: string): Promise<ReviewComment[]> {
    await this.ensureHydrated();
    return this.state.reviewComments.filter((c) => c.diaryEntryId === diaryEntryId);
  }

  async addReviewComment(diaryEntryId: string, movieId: string, text: string) {
    await this.ensureHydrated();
    const user = await this.getCurrentUser();
    if (!user) return { comment: null, blocked: true, message: 'Sign in to comment.' };
    const mod = moderateText(text, this.state.lexicon, { safeMode: user.safeMode });
    if (mod.action === 'block') return { comment: null, blocked: true, message: mod.reason };
    const comment: ReviewComment = {
      id: `rc-${Date.now()}`,
      diaryEntryId,
      movieId,
      userId: user.id,
      authorName: user.displayName,
      authorHandle: user.handle,
      text: text.trim(),
      moderation: mod,
      createdAt: new Date().toISOString(),
    };
    this.state.reviewComments.push(comment);
    this.awardXpAndQuest(user, 10, 'comment_review');
    await this.persist();
    return { comment, blocked: false, message: 'Comment posted.' };
  }

  async getWatchlistMovieIds(userId: string): Promise<string[]> {
    await this.ensureHydrated();
    return [...(this.state.watchlistByUser[userId] ?? [])];
  }

  async toggleWatchlist(movieId: string): Promise<boolean> {
    await this.ensureHydrated();
    const user = (await this.getCurrentUser()) ?? this.state.users[0];
    const set = new Set(this.state.watchlistByUser[user.id] ?? []);
    let added = false;
    if (set.has(movieId)) set.delete(movieId);
    else {
      set.add(movieId);
      added = true;
    }
    this.state.watchlistByUser[user.id] = Array.from(set);
    await this.persist();
    this.notify('*');
    return added;
  }

  async listMovieLists(): Promise<MovieList[]> {
    await this.ensureHydrated();
    return [...this.state.lists];
  }

  async createMovieList(input: { title: string; description: string; ranked: boolean; movieIds: string[] }): Promise<MovieList> {
    await this.ensureHydrated();
    const user = (await this.getCurrentUser()) ?? this.state.users[0];
    const list: MovieList = {
      id: `list-${Date.now()}`,
      ownerUserId: user.id,
      ownerName: user.displayName,
      title: input.title.trim(),
      description: input.description.trim(),
      ranked: input.ranked,
      collaboratorIds: [],
      items: input.movieIds.map((movieId, idx) => ({ movieId, rank: idx + 1 })),
      likesCount: 0,
      createdAt: new Date().toISOString(),
    };
    this.state.lists.unshift(list);
    this.state.activity.unshift({
      id: `act-list-${Date.now()}`,
      actorUserId: user.id,
      actorName: user.displayName,
      actorHandle: user.handle,
      type: 'list_created',
      targetId: list.id,
      summary: `created list "${list.title}" (${list.items.length} films)`,
      createdAt: new Date().toISOString(),
    });
    await this.persist();
    return list;
  }

  async reorderListItems(listId: string, orderedMovieIds: string[]): Promise<MovieList | null> {
    await this.ensureHydrated();
    const list = this.state.lists.find((l) => l.id === listId);
    if (!list) return null;
    const noteByMovie = new Map(list.items.map((it) => [it.movieId, it.note]));
    list.items = orderedMovieIds.map((movieId, idx) => ({
      movieId,
      note: noteByMovie.get(movieId),
      rank: idx + 1,
    }));
    await this.persist();
    return { ...list };
  }

  async addMovieToList(listId: string, movieId: string, note?: string): Promise<MovieList | null> {
    await this.ensureHydrated();
    const list = this.state.lists.find((l) => l.id === listId);
    if (!list) return null;
    if (!list.items.some((i) => i.movieId === movieId)) {
      list.items.push({ movieId, note, rank: list.items.length + 1 });
      await this.persist();
    }
    return { ...list };
  }

  async listFollows(userId: string): Promise<FollowRelation[]> {
    await this.ensureHydrated();
    return this.state.follows.filter((f) => f.followerId === userId);
  }

  async toggleFollow(targetType: FollowRelation['targetType'], targetId: string): Promise<boolean> {
    await this.ensureHydrated();
    const user = (await this.getCurrentUser()) ?? this.state.users[0];
    const idx = this.state.follows.findIndex(
      (f) => f.followerId === user.id && f.targetType === targetType && f.targetId === targetId
    );
    if (idx >= 0) {
      this.state.follows.splice(idx, 1);
      await this.persist();
      return false;
    }
    this.state.follows.push({
      followerId: user.id,
      targetType,
      targetId,
      createdAt: new Date().toISOString(),
    });
    await this.persist();
    return true;
  }

  async listActivityFeed(): Promise<ActivityEvent[]> {
    await this.ensureHydrated();
    return [...this.state.activity].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getTasteMatch(otherUserId: string): Promise<TasteMatch> {
    await this.ensureHydrated();
    const user = (await this.getCurrentUser()) ?? this.state.users[0];
    return computeTasteMatch(user.id, otherUserId, this.state.diaryEntries, SEED_MOVIES);
  }

  async listDailyPuzzles(): Promise<DailyPuzzle[]> {
    return SEED_DAILY_PUZZLES;
  }

  async listQuizQuestions(): Promise<QuizQuestion[]> {
    await this.ensureHydrated();
    return [...this.state.quizQuestions];
  }

  async addQuizQuestion(q: Omit<QuizQuestion, 'id'>): Promise<QuizQuestion> {
    await this.ensureHydrated();
    const created: QuizQuestion = { ...q, id: `quiz-custom-${Date.now()}` };
    this.state.quizQuestions.unshift(created);
    await this.persist();
    return created;
  }

  async recordGameResult(input: {
    game: GameSlug;
    istDate: string;
    won: boolean;
    score: number;
    xpEarned: number;
    attempts: number;
    shareSummary: string;
  }) {
    await this.ensureHydrated();
    const user = (await this.getCurrentUser()) ?? this.state.users[0];
    const session: GameSession = {
      id: `gs-${Date.now()}`,
      userId: user.id,
      game: input.game,
      istDate: input.istDate,
      won: input.won,
      score: input.score,
      xpEarned: input.xpEarned,
      attempts: input.attempts,
      shareSummary: input.shareSummary,
      createdAt: new Date().toISOString(),
    };
    this.state.gameSessions.unshift(session);
    this.awardXpAndQuest(user, input.xpEarned, 'play_game');
    if (input.won && this.state.gameSessions.filter((s) => s.userId === user.id && s.won).length >= 5) {
      if (!user.badges.includes('quiz_champ')) user.badges.push('quiz_champ');
    }
    this.state.activity.unshift({
      id: `act-game-${Date.now()}`,
      actorUserId: user.id,
      actorName: user.displayName,
      actorHandle: user.handle,
      type: 'game_win',
      summary: input.shareSummary.split('\n')[0] || `played ${input.game} (+${input.xpEarned} XP)`,
      createdAt: new Date().toISOString(),
    });
    this.analytics.track({ name: 'game_completed', userId: user.id, props: { game: input.game, won: input.won, xp: input.xpEarned } });
    await this.persist();
    this.notify('*');
    return { user: { ...user }, session };
  }

  async listGameLeaderboard(): Promise<User[]> {
    await this.ensureHydrated();
    return [...this.state.users]
      .filter((u) => !u.isFlaggedSuspicious)
      .sort((a, b) => b.xp - a.xp);
  }

  async listQuests(): Promise<Quest[]> {
    return SEED_QUESTS;
  }

  async listUserQuestProgress(userId: string): Promise<UserQuestProgress[]> {
    await this.ensureHydrated();
    return this.state.questProgress.filter((p) => p.userId === userId);
  }

  async claimQuestReward(questId: string): Promise<User | null> {
    await this.ensureHydrated();
    const user = await this.getCurrentUser();
    if (!user) return null;
    const progress = this.state.questProgress.find(
      (p) => p.questId === questId && p.userId === user.id && p.completed && !p.claimed
    );
    const quest = SEED_QUESTS.find((q) => q.id === questId);
    if (!progress || !quest) return null;
    progress.claimed = true;
    this.awardXpAndQuest(user, quest.xpReward);
    await this.persist();
    this.notify('*');
    return { ...user };
  }

  async getCineWrapped(userId: string, year?: number): Promise<CineWrappedSummary> {
    await this.ensureHydrated();
    const user = this.state.users.find((u) => u.id === userId) ?? this.state.users[0];
    return computeCineWrapped({
      user,
      diaryEntries: this.state.diaryEntries,
      movies: SEED_MOVIES,
      year,
    });
  }

  async getWatchedMovieIds(userId: string): Promise<string[]> {
    await this.ensureHydrated();
    return [...(this.state.watchedByUser[userId] ?? [])];
  }

  async setWatchedStatus(userId: string, movieId: string, watched: boolean): Promise<boolean> {
    await this.ensureHydrated();
    const set = new Set(this.state.watchedByUser[userId] ?? []);
    if (watched) set.add(movieId);
    else set.delete(movieId);
    this.state.watchedByUser[userId] = Array.from(set);
    await this.persist();
    this.notify(movieId);
    return watched;
  }

  async listLivePosts(movieId: string): Promise<LivePost[]> {
    await this.ensureHydrated();
    return this.state.livePosts
      .filter((p) => p.movieId === movieId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async listAllLivePosts(): Promise<LivePost[]> {
    await this.ensureHydrated();
    return [...this.state.livePosts].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async createLivePost(input: CreateLivePostInput) {
    await this.ensureHydrated();
    const user = await this.getCurrentUser();
    if (!user) return { post: null, blocked: true, message: 'Sign in to join FDFS threads.' };

    const club = input.clubId ? this.state.fanClubs.find((c) => c.id === input.clubId) : undefined;
    const moderation = moderateText(input.text, this.state.lexicon, {
      peaceMode: club?.peaceMode,
      safeMode: user.safeMode,
    });

    if (moderation.action === 'block') {
      return { post: null, blocked: true, message: moderation.reason };
    }

    const spoilerRes = resolvePostSpoilerTag(input.authorSpoilerTag, input.text);
    const post: LivePost = {
      id: `live-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      movieId: input.movieId,
      userId: user.id,
      authorName: user.displayName,
      authorHandle: user.handle,
      authorTrustScore: user.trustScore,
      phase: input.phase,
      momentTag: input.momentTag,
      authorSpoilerTag: input.authorSpoilerTag,
      effectiveSpoilerTag: spoilerRes.effectiveTag,
      autoRetaggedSpoiler: spoilerRes.autoRetagged,
      spoilerReason: spoilerRes.spoilerReason,
      text: input.text.trim(),
      starRating: input.starRating,
      moderation,
      reactions: { mass: 0, goosebumps: 0, emotional: 0, boring: 0, mokkai: 0 },
      userReactions: {},
      createdAt: new Date().toISOString(),
      clubId: input.clubId,
    };

    this.state.livePosts.unshift(post);
    this.awardXpAndQuest(user, moderation.action === 'allow' ? 20 : 0, 'fdfs_post');
    await this.persist();
    this.notify(input.movieId);

    const message =
      moderation.action === 'soften'
        ? `Posted with gentle warning: ${moderation.reason}`
        : moderation.action === 'hide'
          ? `Auto-hidden by moderation: ${moderation.reason}`
          : spoilerRes.autoRetagged
            ? `Posted! Spoiler Shield auto-tagged your post: ${spoilerRes.spoilerReason}`
            : 'Live reaction posted!';

    return { post, blocked: false, message };
  }

  async toggleLiveReaction(postId: string, emoji: ReactionEmojiType): Promise<LivePost | null> {
    await this.ensureHydrated();
    const user = await this.getCurrentUser();
    const actor = user?.id ?? 'guest';
    const post = this.state.livePosts.find((p) => p.id === postId);
    if (!post) return null;
    const set = new Set<ReactionEmojiType>(post.userReactions[actor] ?? []);
    if (set.has(emoji)) {
      set.delete(emoji);
      post.reactions[emoji] = Math.max(0, post.reactions[emoji] - 1);
    } else {
      set.add(emoji);
      post.reactions[emoji] = (post.reactions[emoji] ?? 0) + 1;
    }
    post.userReactions[actor] = Array.from(set);
    await this.persist();
    this.notify(post.movieId);
    return { ...post };
  }

  async listLiveReplies(postId: string): Promise<LiveReply[]> {
    await this.ensureHydrated();
    return this.state.liveReplies.filter((r) => r.postId === postId);
  }

  async createLiveReply(postId: string, movieId: string, text: string) {
    await this.ensureHydrated();
    const user = await this.getCurrentUser();
    if (!user) return { reply: null, blocked: true, message: 'Sign in to reply.' };
    const mod = moderateText(text, this.state.lexicon, { safeMode: user.safeMode });
    if (mod.action === 'block') return { reply: null, blocked: true, message: mod.reason };
    const reply: LiveReply = {
      id: `lrep-${Date.now()}`,
      postId,
      movieId,
      userId: user.id,
      authorName: user.displayName,
      authorHandle: user.handle,
      text: text.trim(),
      moderation: mod,
      createdAt: new Date().toISOString(),
    };
    this.state.liveReplies.push(reply);
    await this.persist();
    this.notify(movieId);
    return { reply, blocked: false, message: 'Reply posted.' };
  }

  subscribeToMovieFeed(movieId: string, onChange: () => void): () => void {
    const set = this.listeners.get(movieId) ?? new Set<() => void>();
    set.add(onChange);
    this.listeners.set(movieId, set);
    return () => {
      this.listeners.get(movieId)?.delete(onChange);
    };
  }

  async simulateLiveReaction(movieId: string): Promise<LivePost> {
    await this.ensureHydrated();
    const tpl = SIMULATED_FDFS[this.simCount % SIMULATED_FDFS.length];
    const author = this.state.users[this.simCount % 4];
    this.simCount += 1;
    const text = `${tpl.text} [LIVE #${this.simCount}]`;
    const post: LivePost = {
      id: `live-sim-${Date.now()}-${this.simCount}`,
      movieId,
      userId: author.id,
      authorName: author.displayName,
      authorHandle: author.handle,
      authorTrustScore: author.trustScore,
      phase: tpl.phase,
      momentTag: tpl.momentTag,
      authorSpoilerTag: 'spoiler_free',
      effectiveSpoilerTag: 'spoiler_free',
      autoRetaggedSpoiler: false,
      text,
      starRating: tpl.rating,
      moderation: moderateText(text, this.state.lexicon),
      reactions: tpl.positive
        ? { mass: 7, goosebumps: 6, emotional: 2, boring: 0, mokkai: 0 }
        : { mass: 1, goosebumps: 0, emotional: 0, boring: 4, mokkai: 3 },
      userReactions: {},
      createdAt: new Date().toISOString(),
      isSimulated: true,
    };
    this.state.livePosts.unshift(post);
    await this.persist();
    this.notify(movieId);
    return post;
  }

  async getVerdictForecast(movieId: string): Promise<VerdictForecast> {
    await this.ensureHydrated();
    const posts = this.state.livePosts.filter((p) => p.movieId === movieId);
    const alerts = detectBrigading(posts);
    return computeVerdictForecast({
      movieId,
      posts,
      intervalVotes: this.state.intervalVotes,
      brigadeUserIds: new Set(alerts.flatMap((a) => a.userIds)),
    });
  }

  async getForecastHistory(movieId: string): Promise<ForecastSnapshot[]> {
    await this.ensureHydrated();
    return [...(this.state.forecastHistory[movieId] ?? [])];
  }

  async voteIntervalPoll(movieId: string, choice: IntervalPollChoice): Promise<IntervalVote[]> {
    await this.ensureHydrated();
    const user = await this.getCurrentUser();
    const uid = user?.id ?? 'guest';
    const existing = this.state.intervalVotes.find((v) => v.movieId === movieId && v.userId === uid);
    if (existing) existing.choice = choice;
    else {
      this.state.intervalVotes.push({
        id: `iv-${Date.now()}`,
        movieId,
        userId: uid,
        choice,
        createdAt: new Date().toISOString(),
      });
    }
    await this.persist();
    this.notify(movieId);
    return this.listIntervalVotes(movieId);
  }

  async listIntervalVotes(movieId: string): Promise<IntervalVote[]> {
    await this.ensureHydrated();
    return this.state.intervalVotes.filter((v) => v.movieId === movieId);
  }

  async checkInTheatre(movieId: string, theatreName: string, city: string, showLabel: string): Promise<TheatreCheckin> {
    await this.ensureHydrated();
    const user = await this.getCurrentUser();
    const chk: TheatreCheckin = {
      id: `chk-${Date.now()}`,
      movieId,
      userId: user?.id ?? 'guest',
      theatreName: theatreName.trim(),
      city: city.trim(),
      showLabel: showLabel.trim(),
      createdAt: new Date().toISOString(),
    };
    this.state.checkins.unshift(chk);
    if (user && !user.badges.includes('fdfs_warrior')) user.badges.push('fdfs_warrior');
    await this.persist();
    this.notify(movieId);
    return chk;
  }

  async listTheatreCheckins(movieId: string): Promise<TheatreCheckin[]> {
    await this.ensureHydrated();
    return this.state.checkins.filter((c) => c.movieId === movieId);
  }

  async listFanClubs(): Promise<FanClub[]> {
    await this.ensureHydrated();
    return [...this.state.fanClubs].sort((a, b) => b.inviteCount - a.inviteCount);
  }

  async joinFanClub(clubId: string): Promise<FanClub | null> {
    await this.ensureHydrated();
    const club = this.state.fanClubs.find((c) => c.id === clubId);
    const user = await this.getCurrentUser();
    if (!club) return null;
    club.memberCount += 1;
    if (user && club.peaceMode && !user.badges.includes('peace_maker')) {
      user.badges.push('peace_maker');
    }
    await this.persist();
    return { ...club };
  }

  async toggleClubPeaceMode(clubId: string): Promise<FanClub | null> {
    await this.ensureHydrated();
    const club = this.state.fanClubs.find((c) => c.id === clubId);
    if (!club) return null;
    club.peaceMode = !club.peaceMode;
    await this.persist();
    return { ...club };
  }

  async createInvite(clubId?: string): Promise<InviteRecord> {
    await this.ensureHydrated();
    const user = await this.getCurrentUser();
    const inv: InviteRecord = {
      id: `inv-${Date.now()}`,
      inviterUserId: user?.id ?? 'user-karthik',
      clubId,
      code: `${(user?.handle ?? 'FDFS').slice(0, 6).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`,
      clicks: 0,
      conversions: 0,
      createdAt: new Date().toISOString(),
    };
    this.state.invites.unshift(inv);
    if (user) this.awardXpAndQuest(user, 15, 'invite_friend');
    await this.persist();
    return inv;
  }

  async redeemInvite(code: string): Promise<InviteRecord | null> {
    await this.ensureHydrated();
    const inv = this.state.invites.find((i) => i.code.toLowerCase() === code.trim().toLowerCase());
    if (!inv) return null;
    inv.clicks += 1;
    inv.conversions += 1;
    if (inv.clubId) {
      const club = this.state.fanClubs.find((c) => c.id === inv.clubId);
      if (club) {
        club.inviteCount += 1;
        club.memberCount += 1;
      }
    }
    const inviter = this.state.users.find((u) => u.id === inv.inviterUserId);
    if (inviter) this.awardXpAndQuest(inviter, 40, 'invite_friend');
    await this.persist();
    return { ...inv };
  }

  async listInvites(): Promise<InviteRecord[]> {
    await this.ensureHydrated();
    return [...this.state.invites];
  }

  async listPredictions(userId?: string): Promise<Prediction[]> {
    await this.ensureHydrated();
    return userId
      ? this.state.predictions.filter((p) => p.userId === userId)
      : [...this.state.predictions];
  }

  async submitPrediction(
    movieId: string,
    verdict: VerdictLabel,
    collectionBand: Prediction['collectionBand']
  ): Promise<Prediction> {
    await this.ensureHydrated();
    const user = (await this.getCurrentUser()) ?? this.state.users[0];
    const existing = this.state.predictions.find((p) => p.movieId === movieId && p.userId === user.id);
    if (existing) {
      existing.predictedVerdict = verdict;
      existing.collectionBand = collectionBand;
      await this.persist();
      return { ...existing };
    }
    const pred: Prediction = {
      id: `pred-${Date.now()}`,
      movieId,
      userId: user.id,
      predictedVerdict: verdict,
      collectionBand,
      resolved: false,
      createdAt: new Date().toISOString(),
    };
    this.state.predictions.unshift(pred);
    if (!user.badges.includes('early_bird')) user.badges.push('early_bird');
    this.awardXpAndQuest(user, 20);
    await this.persist();
    this.notify('*');
    return pred;
  }

  async resolvePredictionsForMovie(
    movieId: string,
    actualVerdict: VerdictLabel
  ): Promise<{ resolvedCount: number; bonusAwardedToCurrentUser: number }> {
    await this.ensureHydrated();
    const currentUser = await this.getCurrentUser();
    let resolvedCount = 0;
    let bonusAwardedToCurrentUser = 0;

    for (const pred of this.state.predictions) {
      if (pred.movieId !== movieId || pred.resolved) continue;
      pred.resolved = true;
      const matched = pred.predictedVerdict === actualVerdict;
      const bonus = matched ? 75 : 10;
      pred.pointsAwarded = bonus;
      resolvedCount += 1;

      const owner = this.state.users.find((u) => u.id === pred.userId);
      if (owner) {
        this.awardXpAndQuest(owner, bonus);
        if (currentUser && owner.id === currentUser.id) {
          bonusAwardedToCurrentUser = bonus;
        }
      }
    }

    await this.persist();
    this.notify('*');
    return { resolvedCount, bonusAwardedToCurrentUser };
  }

  async listNotifications(userId: string): Promise<AppNotification[]> {
    await this.ensureHydrated();
    return this.state.notifications.filter((n) => n.userId === userId || n.type === 'release');
  }

  async markNotificationRead(id: string): Promise<void> {
    await this.ensureHydrated();
    const n = this.state.notifications.find((item) => item.id === id);
    if (n) n.read = true;
    await this.persist();
  }

  async listReportsAndAppeals(): Promise<ReportAppeal[]> {
    await this.ensureHydrated();
    return [...this.state.reports];
  }

  async submitReportOrAppeal(input: {
    targetType: ReportAppeal['targetType'];
    targetId: string;
    movieId: string;
    kind: 'report' | 'appeal';
    reason: string;
  }): Promise<ReportAppeal> {
    await this.ensureHydrated();
    const user = await this.getCurrentUser();
    const item: ReportAppeal = {
      id: `rep-${Date.now()}`,
      targetType: input.targetType,
      targetId: input.targetId,
      movieId: input.movieId,
      userId: user?.id ?? 'guest',
      kind: input.kind,
      reason: input.reason.trim(),
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    this.state.reports.unshift(item);
    await this.persist();
    return item;
  }

  async resolveReportOrAppeal(id: string, status: 'approved' | 'rejected', reviewerNote?: string) {
    await this.ensureHydrated();
    const item = this.state.reports.find((r) => r.id === id);
    if (!item) return null;
    item.status = status;
    item.reviewerNote = reviewerNote;
    if (status === 'approved' && item.targetType === 'post') {
      const post = this.state.livePosts.find((p) => p.id === item.targetId);
      if (post) {
        post.moderation = {
          ...post.moderation,
          action: item.kind === 'appeal' ? 'allow' : 'hide',
          reason: reviewerNote || `Resolved via ${item.kind}`,
        };
      }
    }
    await this.persist();
    return { ...item };
  }

  async overridePostModeration(postId: string, action: 'allow' | 'soften' | 'hide' | 'block') {
    await this.ensureHydrated();
    const post = this.state.livePosts.find((p) => p.id === postId);
    if (!post) return null;
    post.moderation = { ...post.moderation, action, reason: `Moderator override → ${action}` };
    await this.persist();
    this.notify(post.movieId);
    return { ...post };
  }

  async listLexicon(): Promise<LexiconEntry[]> {
    await this.ensureHydrated();
    return [...this.state.lexicon];
  }

  async addLexiconEntry(entry: Omit<LexiconEntry, 'id'>): Promise<LexiconEntry> {
    await this.ensureHydrated();
    const item: LexiconEntry = { ...entry, id: `lex-${Date.now()}`, term: entry.term.toLowerCase().trim() };
    this.state.lexicon.unshift(item);
    await this.persist();
    return item;
  }

  async removeLexiconEntry(id: string): Promise<void> {
    await this.ensureHydrated();
    this.state.lexicon = this.state.lexicon.filter((l) => l.id !== id);
    await this.persist();
  }

  async listBrigadeAlerts(movieId?: string): Promise<BrigadeAlert[]> {
    await this.ensureHydrated();
    const target = movieId
      ? this.state.livePosts.filter((p) => p.movieId === movieId)
      : this.state.livePosts;
    return detectBrigading(target);
  }
}
