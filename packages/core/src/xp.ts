import type { BadgeId, DiaryEntry, Quest, User, UserQuestProgress } from './types';

export interface FanLevelDef {
  level: number;
  title: string;
  minXp: number;
}

export const FAN_LEVELS: FanLevelDef[] = [
  { level: 1, title: 'Ticket Collector', minXp: 0 },
  { level: 2, title: 'Matinee Regular', minXp: 150 },
  { level: 3, title: 'Interval Analyst', minXp: 400 },
  { level: 4, title: 'FDFS Warrior', minXp: 800 },
  { level: 5, title: 'Box-Office Oracle', minXp: 1500 },
  { level: 6, title: 'Thalaivar Level Fan', minXp: 2600 },
  { level: 7, title: 'Kollywood Legend', minXp: 4200 },
];

export interface BadgeDef {
  id: BadgeId;
  name: string;
  tamilName: string;
  description: string;
  emoji: string;
  target: number;
}

export const BADGE_DEFINITIONS: Record<BadgeId, BadgeDef> = {
  welcome_kollywood: {
    id: 'welcome_kollywood',
    name: 'Welcome to Kollywood',
    tamilName: 'தமிழ் சினிமா வரவேற்பு',
    description: 'Completed your taste profile and joined Cine Hub.',
    emoji: '🎬',
    target: 1,
  },
  fdfs_warrior: {
    id: 'fdfs_warrior',
    name: 'FDFS Warrior',
    tamilName: 'முதல் நாள் வீரர்',
    description: 'Checked in or posted during a First-Day-First-Show.',
    emoji: '🔥',
    target: 1,
  },
  spoiler_free_hero: {
    id: 'spoiler_free_hero',
    name: 'Spoiler-Free Hero',
    tamilName: 'ஸ்பாய்லர் காப்பாளர்',
    description: 'Shared 3+ clean spoiler-free reviews or live posts.',
    emoji: '🛡️',
    target: 3,
  },
  peace_maker: {
    id: 'peace_maker',
    name: 'Peace Maker',
    tamilName: 'அமைதி தூதர்',
    description: 'Active in Peace Mode fan clubs with zero abuse flags.',
    emoji: '🕊️',
    target: 1,
  },
  early_bird: {
    id: 'early_bird',
    name: 'Early Bird',
    tamilName: 'முதல் கணிப்பாளர்',
    description: 'Submitted a pre-release verdict prediction.',
    emoji: '⚡',
    target: 1,
  },
  decade_explorer: {
    id: 'decade_explorer',
    name: 'Decade Explorer',
    tamilName: 'பத்தாண்டு பயணி',
    description: 'Watched and logged films across 4+ different decades.',
    emoji: '🧭',
    target: 4,
  },
  director_deep_dive: {
    id: 'director_deep_dive',
    name: 'Director Deep-Dive',
    tamilName: 'இயக்குநர் ரசிகன்',
    description: 'Logged 3+ films by the same Tamil director.',
    emoji: '🎥',
    target: 3,
  },
  music_maestro: {
    id: 'music_maestro',
    name: 'Music Maestro',
    tamilName: 'இசைப் பிரியன்',
    description: 'Logged 4+ films scored by the same music director.',
    emoji: '🎵',
    target: 4,
  },
  rewatch_king: {
    id: 'rewatch_king',
    name: 'Rewatch King',
    tamilName: 'மறுபார்வை மன்னன்',
    description: 'Logged 3+ beloved rewatches in your diary.',
    emoji: '🔁',
    target: 3,
  },
  critic_50: {
    id: 'critic_50',
    name: 'Kollywood Critic',
    tamilName: 'சினிமா விமர்சகர்',
    description: 'Written 50 reviews (or 10+ detailed reviews to start).',
    emoji: '✍️',
    target: 50,
  },
  quiz_champ: {
    id: 'quiz_champ',
    name: 'Quiz Champ',
    tamilName: 'வினாடி வினா வெற்றியாளர்',
    description: 'Won 5+ daily puzzles or head-to-head trivia duels.',
    emoji: '🏆',
    target: 5,
  },
  streak_7: {
    id: 'streak_7',
    name: '7-Day Cinema Flame',
    tamilName: '7 நாள் தொடர் ஆர்வம்',
    description: 'Maintained a 7-day logging or arcade streak.',
    emoji: '🕯️',
    target: 7,
  },
};

export function computeLevelFromXp(xp: number): {
  level: number;
  title: string;
  currentLevelXp: number;
  nextLevelXp: number | null;
  progressPct: number;
} {
  const safeXp = Math.max(0, Math.floor(xp));
  let current = FAN_LEVELS[0];
  let next: FanLevelDef | null = FAN_LEVELS[1] ?? null;

  for (let i = 0; i < FAN_LEVELS.length; i++) {
    if (safeXp >= FAN_LEVELS[i].minXp) {
      current = FAN_LEVELS[i];
      next = FAN_LEVELS[i + 1] ?? null;
    }
  }

  const progressPct = next
    ? Math.min(
        100,
        Math.round(((safeXp - current.minXp) / Math.max(1, next.minXp - current.minXp)) * 100)
      )
    : 100;

  return {
    level: current.level,
    title: current.title,
    currentLevelXp: current.minXp,
    nextLevelXp: next?.minXp ?? null,
    progressPct,
  };
}

/**
 * Formats any Date/timestamp into an IST (Asia/Kolkata, UTC+5:30) YYYY-MM-DD calendar date.
 * Ensures midnight rollover checks align cleanly with Tamil Nadu / India Standard Time.
 */
export function getIstDateString(dateInput: Date | string | number = new Date()): string {
  const ms = typeof dateInput === 'number' ? dateInput : new Date(dateInput).getTime();
  const istOffsetMs = 330 * 60 * 1000; // +05:30
  const istDate = new Date(ms + istOffsetMs);
  return istDate.toISOString().slice(0, 10);
}

export function diffIstDays(olderIstDate: string, newerIstDate: string): number {
  const a = new Date(`${olderIstDate}T00:00:00Z`).getTime();
  const b = new Date(`${newerIstDate}T00:00:00Z`).getTime();
  return Math.round((b - a) / 86_400_000);
}

export interface StreakUpdateResult {
  streakDays: number;
  longestStreak: number;
  streakFreezes: number;
  lastActiveIstDate: string;
  usedFreeze: boolean;
  earnedFreeze: boolean;
  milestoneHit: number | null;
}

/**
 * Updates daily streak in IST with gentle earned Streak Freezes:
 * - Same IST day -> unchanged
 * - Next IST day (diff = 1) -> streak + 1; every 7 days grants +1 freeze (cap 2)
 * - Missed exactly 1 day (diff = 2) and user has >= 1 freeze -> spends 1 freeze and keeps streak!
 * - Missed > 1 day (or no freeze) -> resets softly to 1 (no shaming).
 */
export function updateStreakForIstActivity(
  state: Pick<User, 'streakDays' | 'longestStreak' | 'streakFreezes' | 'lastActiveIstDate'>,
  now: Date | string | number = new Date()
): StreakUpdateResult {
  const todayIst = getIstDateString(now);

  if (!state.lastActiveIstDate) {
    return {
      streakDays: 1,
      longestStreak: Math.max(1, state.longestStreak),
      streakFreezes: state.streakFreezes,
      lastActiveIstDate: todayIst,
      usedFreeze: false,
      earnedFreeze: false,
      milestoneHit: null,
    };
  }

  const gap = diffIstDays(state.lastActiveIstDate, todayIst);

  if (gap <= 0) {
    return {
      streakDays: state.streakDays,
      longestStreak: state.longestStreak,
      streakFreezes: state.streakFreezes,
      lastActiveIstDate: state.lastActiveIstDate,
      usedFreeze: false,
      earnedFreeze: false,
      milestoneHit: null,
    };
  }

  let nextStreak = 1;
  let freezes = state.streakFreezes;
  let usedFreeze = false;

  if (gap === 1) {
    nextStreak = state.streakDays + 1;
  } else if (gap === 2 && freezes > 0) {
    freezes -= 1;
    nextStreak = state.streakDays + 1;
    usedFreeze = true;
  } else {
    nextStreak = 1;
  }

  let earnedFreeze = false;
  if (nextStreak > 0 && nextStreak % 7 === 0 && freezes < 2) {
    freezes += 1;
    earnedFreeze = true;
  }

  const milestoneHit =
    nextStreak === 7 || nextStreak === 30 || nextStreak === 100 ? nextStreak : null;

  return {
    streakDays: nextStreak,
    longestStreak: Math.max(state.longestStreak, nextStreak),
    streakFreezes: freezes,
    lastActiveIstDate: todayIst,
    usedFreeze,
    earnedFreeze,
    milestoneHit,
  };
}

export function advanceQuestProgress(
  quests: Quest[],
  currentProgress: UserQuestProgress[],
  userId: string,
  actionType: Quest['actionType'],
  periodKey: string
): { updated: UserQuestProgress[]; newlyCompleted: Quest[] } {
  const next = currentProgress.map((p) => ({ ...p }));
  const newlyCompleted: Quest[] = [];

  for (const q of quests) {
    if (q.actionType !== actionType) continue;
    let item = next.find(
      (p) => p.questId === q.id && p.userId === userId && p.periodKey === periodKey
    );
    if (!item) {
      item = {
        questId: q.id,
        userId,
        progress: 0,
        completed: false,
        claimed: false,
        periodKey,
      };
      next.push(item);
    }
    if (!item.completed) {
      item.progress += 1;
      if (item.progress >= q.targetCount) {
        item.completed = true;
        newlyCompleted.push(q);
      }
    }
  }

  return { updated: next, newlyCompleted };
}

export function computeUserBadgeProgress(
  user: User,
  diaryEntries: DiaryEntry[],
  movieDecadesById: Map<string, string>,
  movieDirectorsById: Map<string, string>,
  movieMusicById: Map<string, string>,
  gamesWonCount: number
): Record<BadgeId, { earned: boolean; current: number; target: number }> {
  const myLogs = diaryEntries.filter((d) => d.userId === user.id);
  const decades = new Set(myLogs.map((l) => movieDecadesById.get(l.movieId)).filter(Boolean));

  const dirCounts = new Map<string, number>();
  const musCounts = new Map<string, number>();
  for (const l of myLogs) {
    const dir = movieDirectorsById.get(l.movieId);
    const mus = movieMusicById.get(l.movieId);
    if (dir) dirCounts.set(dir, (dirCounts.get(dir) ?? 0) + 1);
    if (mus) musCounts.set(mus, (musCounts.get(mus) ?? 0) + 1);
  }

  const maxDir = Math.max(0, ...Array.from(dirCounts.values()));
  const maxMus = Math.max(0, ...Array.from(musCounts.values()));
  const rewatches = myLogs.filter((l) => l.rewatch).length;
  const reviews = myLogs.filter((l) => Boolean(l.reviewText?.trim())).length;

  const progressMap: Record<BadgeId, { earned: boolean; current: number; target: number }> = {
    welcome_kollywood: {
      earned: user.badges.includes('welcome_kollywood') || user.onboardingCompleted,
      current: user.onboardingCompleted ? 1 : 0,
      target: 1,
    },
    fdfs_warrior: {
      earned: user.badges.includes('fdfs_warrior'),
      current: user.badges.includes('fdfs_warrior') ? 1 : 0,
      target: 1,
    },
    spoiler_free_hero: {
      earned: user.badges.includes('spoiler_free_hero'),
      current: Math.min(3, myLogs.filter((l) => !l.containsSpoilers && Boolean(l.reviewText)).length),
      target: 3,
    },
    peace_maker: {
      earned: user.badges.includes('peace_maker'),
      current: user.badges.includes('peace_maker') ? 1 : 0,
      target: 1,
    },
    early_bird: {
      earned: user.badges.includes('early_bird'),
      current: user.badges.includes('early_bird') ? 1 : 0,
      target: 1,
    },
    decade_explorer: {
      earned: user.badges.includes('decade_explorer') || decades.size >= 4,
      current: Math.min(4, decades.size),
      target: 4,
    },
    director_deep_dive: {
      earned: user.badges.includes('director_deep_dive') || maxDir >= 3,
      current: Math.min(3, maxDir),
      target: 3,
    },
    music_maestro: {
      earned: user.badges.includes('music_maestro') || maxMus >= 4,
      current: Math.min(4, maxMus),
      target: 4,
    },
    rewatch_king: {
      earned: user.badges.includes('rewatch_king') || rewatches >= 3,
      current: Math.min(3, rewatches),
      target: 3,
    },
    critic_50: {
      earned: user.badges.includes('critic_50') || reviews >= 50,
      current: Math.min(50, reviews),
      target: 50,
    },
    quiz_champ: {
      earned: user.badges.includes('quiz_champ') || gamesWonCount >= 5,
      current: Math.min(5, gamesWonCount),
      target: 5,
    },
    streak_7: {
      earned: user.badges.includes('streak_7') || user.longestStreak >= 7,
      current: Math.min(7, user.streakDays),
      target: 7,
    },
  };

  return progressMap;
}
