/**
 * @cine-hub/core — Pure TypeScript domain models.
 * Zero framework or DOM dependencies; shared across Expo mobile and Next.js web.
 */

export type AppLocale = 'en' | 'ta' | 'tanglish';
export type ThemeMode = 'dark' | 'light';

export type WatchMedium = 'theatre' | 'ott' | 'home';
export type ReleaseCategory = 'now_releasing' | 'upcoming' | 'pongal_calendar' | 'catalog';

export interface Person {
  id: string;
  name: string;
  tamilName: string;
  role: 'actor' | 'director' | 'music_director';
  avatarColor: string;
  bio: string;
  famousFor: string[];
}

export interface MovieCredit {
  movieId: string;
  personId: string;
  role: 'hero' | 'heroine' | 'director' | 'music_director' | 'supporting';
  characterName?: string;
}

export interface WhereToWatch {
  inTheatres: boolean;
  ottPlatforms: string[];
}

export interface Movie {
  id: string;
  tmdbId?: number;
  slug: string;
  title: string;
  tamilTitle: string;
  tanglishKeywords: string[];
  tagline: string;
  year: number;
  decade: string; // e.g. '1990s', '2020s'
  directorId: string;
  directorName: string;
  musicDirectorId: string;
  musicDirectorName: string;
  heroId: string;
  heroName: string;
  castIds: string[];
  castNames: string[];
  genres: string[];
  moodTags: Array<'Mass' | 'Feel-good' | 'Thriller' | 'Underrated' | 'Family' | 'Musical'>;
  runtimeMinutes: number;
  certification: 'U' | 'UA' | 'A';
  releaseDate: string;
  category: ReleaseCategory;
  isPongalRelease: boolean;
  isLiveFdfs: boolean;
  isHiddenGem?: boolean;
  posterTheme: {
    primary: string;
    secondary: string;
    accent: string;
    motif: 'crown' | 'flame' | 'wave' | 'drum' | 'compass' | 'reel';
  };
  posterUrl?: string; // Optional TMDB URL when configured
  synopsis: string;
  whereToWatch: WhereToWatch;
  avgRating: number;
  ratingCount: number;
}

export interface TasteProfile {
  favoriteActors: string[];
  favoriteDirectors: string[];
  favoriteGenres: string[];
  favoriteEras: string[];
}

export interface User {
  id: string;
  handle: string;
  displayName: string;
  bio: string;
  avatarColor: string;
  city: string; // City-level only, never precise GPS
  locale: AppLocale;
  safeMode: boolean;
  createdAt: string;
  trustScore: number;
  isFlaggedSuspicious?: boolean;
  role: 'fan' | 'moderator';
  xp: number;
  level: number;
  levelTitle: string;
  streakDays: number;
  longestStreak: number;
  streakFreezes: number;
  lastActiveIstDate: string | null;
  favoriteFourMovieIds: string[];
  tasteProfile: TasteProfile;
  badges: BadgeId[];
  referralCode: string;
  points: number;
  onboardingCompleted: boolean;
}

export interface DiaryEntry {
  id: string;
  userId: string;
  movieId: string;
  watchedDate: string; // YYYY-MM-DD (IST)
  rating?: number; // 0.5 .. 5.0 in 0.5 increments
  liked: boolean;
  rewatch: boolean;
  medium: WatchMedium;
  theatreOrPlatform?: string;
  companions?: string[];
  tags: string[];
  reviewText?: string;
  containsSpoilers: boolean;
  autoRetaggedSpoiler?: boolean;
  moderation?: ModerationDecision;
  likesCount: number;
  likedByUserIds: string[];
  pendingSync?: boolean; // True when queued offline
  createdAt: string;
}

export interface ReviewComment {
  id: string;
  diaryEntryId: string;
  movieId: string;
  userId: string;
  authorName: string;
  authorHandle: string;
  text: string;
  moderation: ModerationDecision;
  createdAt: string;
}

export interface WatchlistItem {
  userId: string;
  movieId: string;
  addedAt: string;
}

export interface MovieList {
  id: string;
  ownerUserId: string;
  ownerName: string;
  title: string;
  description: string;
  ranked: boolean;
  isEditorial?: boolean;
  collaboratorIds: string[];
  items: Array<{ movieId: string; note?: string; rank: number }>;
  likesCount: number;
  createdAt: string;
}

export interface FollowRelation {
  followerId: string;
  targetType: 'user' | 'person' | 'club';
  targetId: string;
  createdAt: string;
}

export interface ActivityEvent {
  id: string;
  actorUserId: string;
  actorName: string;
  actorHandle: string;
  type: 'diary_log' | 'review' | 'list_created' | 'badge_earned' | 'game_win' | 'prediction';
  movieId?: string;
  targetId?: string;
  summary: string;
  createdAt: string;
}

export interface TasteMatch {
  compatibilityPct: number;
  sharedCount: number;
  bothLoved: Movie[];
  disagreed: Array<{ movie: Movie; ratingA: number; ratingB: number }>;
}

// ==================================================
// GAMES, STREAKS, QUESTS, BADGES
// ==================================================
export type GameSlug =
  | 'cine_dle'
  | 'connections'
  | 'higher_lower'
  | 'emoji_decoder'
  | 'plot_3_lines'
  | 'cast_connect'
  | 'frame_by_frame'
  | 'dialogue_hint'
  | 'timeline_sort'
  | 'duel'
  | 'prediction_league'
  | 'fdfs_bingo';

export interface ConnectionsGroup {
  id: string;
  title: string;
  difficulty: 'yellow' | 'green' | 'blue' | 'purple';
  items: [string, string, string, string];
}

export interface ConnectionsPuzzle {
  id: string;
  title: string;
  groups: [ConnectionsGroup, ConnectionsGroup, ConnectionsGroup, ConnectionsGroup];
}

export interface DailyPuzzle {
  id: string;
  dayIndex: number; // 0..29 rotating daily puzzles
  targetMovieId: string;
  emojiClue: string;
  tanglishHint: string;
  tamilHint: string;
  plotLines: [string, string, string];
  dialogueHintPrompt: string;
  dialogueOptions: string[];
  dialogueAnswerIndex: number;
}

export type ClueMatchStatus = 'exact' | 'close' | 'miss';

export interface CineDleGuessResult {
  guessMovieId: string;
  guessTitle: string;
  isCorrect: boolean;
  year: { value: number; status: ClueMatchStatus; direction: 'up' | 'down' | 'match' };
  genre: { value: string; status: ClueMatchStatus };
  hero: { value: string; status: ClueMatchStatus };
  director: { value: string; status: ClueMatchStatus };
  music: { value: string; status: ClueMatchStatus };
  runtime: { value: number; status: ClueMatchStatus; direction: 'up' | 'down' | 'match' };
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  tamilPrompt?: string;
  options: [string, string, string, string];
  correctIndex: number;
  category: 'era' | 'actor' | 'director' | 'music' | 'trivia';
  difficulty: 'easy' | 'medium' | 'hard';
  eraTag: string;
  explanation: string;
}

export interface GameSession {
  id: string;
  userId: string;
  game: GameSlug;
  istDate: string;
  won: boolean;
  score: number;
  xpEarned: number;
  attempts: number;
  shareSummary: string;
  createdAt: string;
}

export type BadgeId =
  | 'welcome_kollywood'
  | 'fdfs_warrior'
  | 'spoiler_free_hero'
  | 'peace_maker'
  | 'early_bird'
  | 'decade_explorer'
  | 'director_deep_dive'
  | 'music_maestro'
  | 'rewatch_king'
  | 'critic_50'
  | 'quiz_champ'
  | 'streak_7';

export interface Quest {
  id: string;
  title: string;
  tamilTitle: string;
  description: string;
  cadence: 'daily' | 'weekly' | 'seasonal';
  targetCount: number;
  xpReward: number;
  actionType: 'log_movie' | 'play_game' | 'write_review' | 'comment_review' | 'fdfs_post' | 'invite_friend';
}

export interface UserQuestProgress {
  questId: string;
  userId: string;
  progress: number;
  completed: boolean;
  claimed: boolean;
  periodKey: string; // IST date or ISO week
}

// ==================================================
// LIVE FDFS & TANGLISH MODERATION
// ==================================================
export type ShowPhase = 'before_show' | 'intro' | 'interval' | 'post_interval' | 'climax' | 'after_show';
export type MomentTag = 'intro' | 'interval_block' | 'climax' | 'bgm' | 'comedy' | 'general';
export type ReactionEmojiType = 'mass' | 'goosebumps' | 'emotional' | 'boring' | 'mokkai';
export type SpoilerTag = 'spoiler_free' | 'contains_spoilers';
export type ModerationAction = 'allow' | 'soften' | 'hide' | 'block';
export type VerdictLabel = 'Blockbuster' | 'Hit' | 'Average' | 'Flop';
export type IntervalPollChoice = 'mass' | 'good' | 'average' | 'boring';

export interface ModerationDecision {
  action: ModerationAction;
  reason: string;
  confidence: number;
  flags: string[];
  normalizedText: string;
  matchedTerms: string[];
  usedLlmFallback?: boolean;
}

export interface SpoilerCheckResult {
  hasSpoilerSignal: boolean;
  confidence: number;
  matchedSignals: string[];
  reason?: string;
}

export interface LivePost {
  id: string;
  movieId: string;
  userId: string;
  authorName: string;
  authorHandle: string;
  authorTrustScore: number;
  phase: ShowPhase;
  momentTag: MomentTag;
  authorSpoilerTag: SpoilerTag;
  effectiveSpoilerTag: SpoilerTag;
  autoRetaggedSpoiler: boolean;
  spoilerReason?: string;
  text: string;
  starRating?: number;
  moderation: ModerationDecision;
  reactions: Record<ReactionEmojiType, number>;
  userReactions: Record<string, ReactionEmojiType[]>;
  createdAt: string;
  isSimulated?: boolean;
  clubId?: string;
}

export interface LiveReply {
  id: string;
  postId: string;
  movieId: string;
  userId: string;
  authorName: string;
  authorHandle: string;
  text: string;
  moderation: ModerationDecision;
  createdAt: string;
}

export interface WatchedStatus {
  userId: string;
  movieId: string;
  watched: boolean;
  updatedAt: string;
}

export interface IntervalVote {
  id: string;
  movieId: string;
  userId: string;
  choice: IntervalPollChoice;
  createdAt: string;
}

export interface TheatreCheckin {
  id: string;
  movieId: string;
  userId: string;
  theatreName: string;
  city: string; // City-level only, never precise GPS
  showLabel: string;
  createdAt: string;
}

export interface FanClub {
  id: string;
  name: string;
  tamilName: string;
  tagline: string;
  city: string;
  peaceMode: boolean;
  memberCount: number;
  inviteCount: number;
  accentColor: string;
  createdBy: string;
}

export interface InviteRecord {
  id: string;
  inviterUserId: string;
  clubId?: string;
  code: string;
  clicks: number;
  conversions: number;
  createdAt: string;
}

export interface Prediction {
  id: string;
  movieId: string;
  userId: string;
  predictedVerdict: VerdictLabel;
  collectionBand: '<25Cr' | '25-75Cr' | '75-150Cr' | '150Cr+';
  pointsAwarded?: number;
  resolved: boolean;
  createdAt: string;
}

export interface ReportAppeal {
  id: string;
  targetType: 'post' | 'diary' | 'reply';
  targetId: string;
  movieId: string;
  userId: string;
  kind: 'report' | 'appeal';
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewerNote?: string;
  createdAt: string;
}

export interface ForecastSnapshot {
  movieId: string;
  timestamp: string;
  verdict: VerdictLabel;
  confidence: number;
  score: number;
}

export interface VerdictForecast {
  movieId: string;
  verdict: VerdictLabel;
  confidence: number;
  score: number;
  sampleSize: number;
  disclaimer: string;
  phaseTrend: Array<{ phase: ShowPhase; avgScore: number; count: number }>;
  breakdown: {
    reactionScore: number;
    intervalPollScore: number;
    ratingScore: number;
    phaseMomentum: number;
    trustAdjustmentNote: string;
  };
  explanation: string[];
}

export interface LexiconEntry {
  id: string;
  term: string;
  category: 'hype' | 'banter' | 'abuse' | 'slur' | 'threat' | 'piracy';
  severity: ModerationAction;
  note: string;
}

export interface BrigadeAlert {
  id: string;
  movieId: string;
  normalizedSnippet: string;
  accountCount: number;
  userIds: string[];
  detectedAt: string;
  resolved: boolean;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  body: string;
  type: 'release' | 'streak' | 'quest' | 'club_milestone' | 'friend_activity' | 'moderation';
  read: boolean;
  createdAt: string;
}

export interface CineWrappedSummary {
  year: number;
  totalWatched: number;
  hoursWatched: number;
  averageRating: number;
  rewatchCount: number;
  rewatchRatioPct: number;
  theatreCount: number;
  ottCount: number;
  homeCount: number;
  topGenre: string;
  topDirector: string;
  topActor: string;
  topMusicDirector: string;
  decadesExplored: string[];
  longestStreak: number;
  personaTitle: string;
  monthlyCounts: Array<{ month: string; count: number }>;
  tasteFingerprint: Array<{ axis: string; score: number }>;
}

export interface AnalyticsEvent {
  name: string;
  userId?: string;
  props?: Record<string, string | number | boolean>;
  timestamp: string;
}
