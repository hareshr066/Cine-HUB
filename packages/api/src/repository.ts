import type {
  ActivityEvent,
  AnalyticsEvent,
  AppLocale,
  AppNotification,
  BrigadeAlert,
  CineWrappedSummary,
  DailyPuzzle,
  DiaryEntry,
  FanClub,
  FollowRelation,
  ForecastSnapshot,
  GameSession,
  GameSlug,
  IntervalPollChoice,
  IntervalVote,
  InviteRecord,
  LexiconEntry,
  LivePost,
  LiveReply,
  MomentTag,
  Movie,
  MovieCredit,
  MovieList,
  Person,
  Prediction,
  Quest,
  QuizQuestion,
  ReactionEmojiType,
  ReportAppeal,
  ReviewComment,
  ShowPhase,
  SpoilerTag,
  TasteMatch,
  TasteProfile,
  TheatreCheckin,
  User,
  UserQuestProgress,
  VerdictForecast,
  VerdictLabel,
  WatchMedium,
} from '@cine-hub/core';

export interface StorageAdapter {
  getItem(key: string): Promise<string | null> | string | null;
  setItem(key: string, value: string): Promise<void> | void;
  removeItem?(key: string): Promise<void> | void;
}

export interface AnalyticsTracker {
  track(event: Omit<AnalyticsEvent, 'timestamp'>): void;
  getRecentEvents(): AnalyticsEvent[];
}

export interface CreateDiaryInput {
  movieId: string;
  watchedDate: string;
  rating?: number;
  liked?: boolean;
  rewatch?: boolean;
  medium: WatchMedium;
  theatreOrPlatform?: string;
  companions?: string[];
  tags?: string[];
  reviewText?: string;
  containsSpoilers?: boolean;
  offlineSimulated?: boolean;
}

export interface CreateLivePostInput {
  movieId: string;
  phase: ShowPhase;
  momentTag: MomentTag;
  authorSpoilerTag: SpoilerTag;
  text: string;
  starRating?: number;
  clubId?: string;
}

export interface CineHubRepository {
  readonly mode: 'mock' | 'supabase';

  // Auth, Onboarding & Settings
  getCurrentUser(): Promise<User | null>;
  signInDemo(userIdOrHandle: string, displayName?: string, city?: string): Promise<User>;
  signOut(): Promise<void>;
  listUsers(): Promise<User[]>;
  completeOnboarding(input: {
    locale: AppLocale;
    tasteProfile: TasteProfile;
    quickRatings: Array<{ movieId: string; rating: number }>;
  }): Promise<User>;
  updatePreferences(patch: Partial<Pick<User, 'locale' | 'safeMode' | 'city' | 'bio' | 'favoriteFourMovieIds'>>): Promise<User | null>;
  exportUserData(): Promise<string>;
  deleteAccount(): Promise<void>;

  // Catalog, Search, Recommendations & People
  listMovies(): Promise<Movie[]>;
  getMovieById(id: string): Promise<Movie | null>;
  listPeople(): Promise<Person[]>;
  listCredits(): Promise<MovieCredit[]>;
  getRecommendations(userId: string): Promise<Array<{ movie: Movie; score: number; reason: string }>>;

  // Diary, Ratings, Reviews, Watchlist & Offline Queue
  listDiaryEntries(filters?: { userId?: string; movieId?: string }): Promise<DiaryEntry[]>;
  addDiaryEntry(input: CreateDiaryInput): Promise<{ entry: DiaryEntry; xpAwarded: number; queuedOffline: boolean }>;
  getOfflineQueueCount(): Promise<number>;
  syncOfflineQueue(): Promise<number>;
  toggleDiaryLike(entryId: string): Promise<DiaryEntry | null>;
  listReviewComments(diaryEntryId: string): Promise<ReviewComment[]>;
  addReviewComment(diaryEntryId: string, movieId: string, text: string): Promise<{ comment: ReviewComment | null; blocked: boolean; message: string }>;
  getWatchlistMovieIds(userId: string): Promise<string[]>;
  toggleWatchlist(movieId: string): Promise<boolean>;

  // Lists & Social
  listMovieLists(): Promise<MovieList[]>;
  createMovieList(input: { title: string; description: string; ranked: boolean; movieIds: string[] }): Promise<MovieList>;
  reorderListItems(listId: string, orderedMovieIds: string[]): Promise<MovieList | null>;
  addMovieToList(listId: string, movieId: string, note?: string): Promise<MovieList | null>;
  listFollows(userId: string): Promise<FollowRelation[]>;
  toggleFollow(targetType: FollowRelation['targetType'], targetId: string): Promise<boolean>;
  listActivityFeed(): Promise<ActivityEvent[]>;
  getTasteMatch(otherUserId: string): Promise<TasteMatch>;

  // Games, Quests, Streaks & Wrapped
  listDailyPuzzles(): Promise<DailyPuzzle[]>;
  listQuizQuestions(): Promise<QuizQuestion[]>;
  addQuizQuestion(q: Omit<QuizQuestion, 'id'>): Promise<QuizQuestion>;
  recordGameResult(input: {
    game: GameSlug;
    istDate: string;
    won: boolean;
    score: number;
    xpEarned: number;
    attempts: number;
    shareSummary: string;
  }): Promise<{ user: User; session: GameSession }>;
  listGameLeaderboard(): Promise<User[]>;
  listQuests(): Promise<Quest[]>;
  listUserQuestProgress(userId: string): Promise<UserQuestProgress[]>;
  claimQuestReward(questId: string): Promise<User | null>;
  getCineWrapped(userId: string, year?: number): Promise<CineWrappedSummary>;

  // Live FDFS & Spoiler Shield
  getWatchedMovieIds(userId: string): Promise<string[]>;
  setWatchedStatus(userId: string, movieId: string, watched: boolean): Promise<boolean>;
  listLivePosts(movieId: string): Promise<LivePost[]>;
  listAllLivePosts(): Promise<LivePost[]>;
  createLivePost(input: CreateLivePostInput): Promise<{ post: LivePost | null; blocked: boolean; message: string }>;
  toggleLiveReaction(postId: string, emoji: ReactionEmojiType): Promise<LivePost | null>;
  listLiveReplies(postId: string): Promise<LiveReply[]>;
  createLiveReply(postId: string, movieId: string, text: string): Promise<{ reply: LiveReply | null; blocked: boolean; message: string }>;
  subscribeToMovieFeed(movieId: string, onChange: () => void): () => void;
  simulateLiveReaction(movieId: string): Promise<LivePost>;
  getVerdictForecast(movieId: string): Promise<VerdictForecast>;
  getForecastHistory(movieId: string): Promise<ForecastSnapshot[]>;
  voteIntervalPoll(movieId: string, choice: IntervalPollChoice): Promise<IntervalVote[]>;
  listIntervalVotes(movieId: string): Promise<IntervalVote[]>;
  checkInTheatre(movieId: string, theatreName: string, city: string, showLabel: string): Promise<TheatreCheckin>;
  listTheatreCheckins(movieId: string): Promise<TheatreCheckin[]>;

  // Fan Clubs, Invites & Predictions
  listFanClubs(): Promise<FanClub[]>;
  joinFanClub(clubId: string): Promise<FanClub | null>;
  toggleClubPeaceMode(clubId: string): Promise<FanClub | null>;
  createInvite(clubId?: string): Promise<InviteRecord>;
  redeemInvite(code: string): Promise<InviteRecord | null>;
  listInvites(): Promise<InviteRecord[]>;
  listPredictions(userId?: string): Promise<Prediction[]>;
  submitPrediction(movieId: string, verdict: VerdictLabel, collectionBand: Prediction['collectionBand']): Promise<Prediction>;
  resolvePredictionsForMovie(movieId: string, actualVerdict: VerdictLabel): Promise<{ resolvedCount: number; bonusAwardedToCurrentUser: number }>;

  // Moderation, Reports, Appeals, Notifications & Admin
  listNotifications(userId: string): Promise<AppNotification[]>;
  markNotificationRead(id: string): Promise<void>;
  listReportsAndAppeals(): Promise<ReportAppeal[]>;
  submitReportOrAppeal(input: {
    targetType: ReportAppeal['targetType'];
    targetId: string;
    movieId: string;
    kind: 'report' | 'appeal';
    reason: string;
  }): Promise<ReportAppeal>;
  resolveReportOrAppeal(id: string, status: 'approved' | 'rejected', reviewerNote?: string): Promise<ReportAppeal | null>;
  overridePostModeration(postId: string, action: 'allow' | 'soften' | 'hide' | 'block'): Promise<LivePost | null>;
  listLexicon(): Promise<LexiconEntry[]>;
  addLexiconEntry(entry: Omit<LexiconEntry, 'id'>): Promise<LexiconEntry>;
  removeLexiconEntry(id: string): Promise<void>;
  listBrigadeAlerts(movieId?: string): Promise<BrigadeAlert[]>;
}
