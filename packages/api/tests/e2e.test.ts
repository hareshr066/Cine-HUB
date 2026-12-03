import { describe, expect, it } from 'vitest';
import {
  BADGE_DEFINITIONS,
  canRevealLivePost,
  evaluateCineDleGuess,
  getDailyPuzzleForIstDate,
  getIstDateString,
} from '../../core/src';
import {
  MockCineHubRepository,
  SEED_DAILY_PUZZLES,
  SEED_DIARY_ENTRIES,
  SEED_FAN_CLUBS,
  SEED_LIVE_POSTS,
  SEED_MOVIES,
  SEED_QUESTS,
  SEED_QUIZ_QUESTIONS,
  SEED_USERS,
} from '../src';

describe('Seed Volume & Integrity (Section 7)', () => {
  it('meets all required seed dataset counts', () => {
    expect(SEED_MOVIES.length).toBeGreaterThanOrEqual(40);
    expect(SEED_USERS.length).toBeGreaterThanOrEqual(30);
    expect(SEED_DIARY_ENTRIES.length).toBeGreaterThanOrEqual(300);
    expect(SEED_QUIZ_QUESTIONS.length).toBeGreaterThanOrEqual(300);
    expect(SEED_DAILY_PUZZLES.length).toBeGreaterThanOrEqual(30);
    expect(Object.keys(BADGE_DEFINITIONS).length).toBe(12);
    expect(SEED_QUESTS.length).toBe(20);
    expect(SEED_FAN_CLUBS.length).toBe(3);
    expect(SEED_LIVE_POSTS.length).toBeGreaterThanOrEqual(200);
  });
});

describe('E2E Smoke Flows (Onboarding, Log, Puzzle, Quest, Spoiler Shield)', () => {
  it('1. Onboarding seeds taste profile, quick-ratings, XP, and Welcome badge', async () => {
    const repo = new MockCineHubRepository();
    const fresh = await repo.signInDemo('new_tamil_fan', 'New Fan', 'Madurai');
    expect(fresh.onboardingCompleted).toBe(false);

    const onboarded = await repo.completeOnboarding({
      locale: 'tanglish',
      tasteProfile: {
        favoriteActors: ['Vikramaditya Raj'],
        favoriteDirectors: ['K. Elango'],
        favoriteGenres: ['Action', 'Thriller'],
        favoriteEras: ['1990s', '2020s'],
      },
      quickRatings: SEED_MOVIES.slice(5, 15).map((m) => ({ movieId: m.id, rating: 4.5 })),
    });

    expect(onboarded.onboardingCompleted).toBe(true);
    expect(onboarded.badges).toContain('welcome_kollywood');
    expect(onboarded.xp).toBeGreaterThanOrEqual(100);
  });

  it('2. Quick-log movie with half-star rating, offline queue, and sync', async () => {
    const repo = new MockCineHubRepository();
    const res = await repo.addDiaryEntry({
      movieId: 'vetri-mugam',
      watchedDate: '2026-12-03',
      rating: 4.5,
      liked: true,
      rewatch: false,
      medium: 'theatre',
      theatreOrPlatform: 'Rohini Silver Screens',
      reviewText: 'Semma mass theatre experience!',
      containsSpoilers: false,
      offlineSimulated: true,
    });

    expect(res.entry.rating).toBe(4.5);
    expect(res.queuedOffline).toBe(true);
    expect(await repo.getOfflineQueueCount()).toBe(1);

    const synced = await repo.syncOfflineQueue();
    expect(synced).toBe(1);
    expect(await repo.getOfflineQueueCount()).toBe(0);
  });

  it('3 & 4. Play Daily Cine-dle puzzle and complete/claim Daily Quest', async () => {
    const repo = new MockCineHubRepository();
    const puzzles = await repo.listDailyPuzzles();
    const istToday = getIstDateString();
    const todayPuzzle = getDailyPuzzleForIstDate(puzzles, istToday);
    const targetMovie = SEED_MOVIES.find((m) => m.id === todayPuzzle.targetMovieId)!;

    const guessResult = evaluateCineDleGuess(targetMovie, targetMovie);
    expect(guessResult.isCorrect).toBe(true);

    const played = await repo.recordGameResult({
      game: 'cine_dle',
      istDate: istToday,
      won: true,
      score: 100,
      xpEarned: 80,
      attempts: 1,
      shareSummary: 'Cine Hub Cine-dle 1/6',
    });
    expect(played.user.xp).toBeGreaterThan(920);

    const progress = await repo.listUserQuestProgress('user-karthik');
    const gameQuest = progress.find((q) => q.questId === 'q-daily-2');
    expect(gameQuest?.completed).toBe(true);

    const claimed = await repo.claimQuestReward('q-daily-2');
    expect(claimed?.xp).toBeGreaterThan(played.user.xp);
  });

  it('5. Mark watched and reveal blurred spoilers', async () => {
    const repo = new MockCineHubRepository();
    const user = await repo.getCurrentUser();
    expect(user).not.toBeNull();

    const posts = await repo.listLivePosts('vetri-mugam');
    const spoilerPost = posts.find(
      (p) => p.effectiveSpoilerTag === 'contains_spoilers' && p.userId !== user!.id
    )!;
    expect(spoilerPost).toBeDefined();

    // Initially unwatched for vetri-mugam
    const watchedBefore = await repo.getWatchedMovieIds(user!.id);
    expect(watchedBefore).not.toContain('vetri-mugam');
    expect(canRevealLivePost(spoilerPost, false, user!.id)).toBe(false);

    // Mark watched -> spoiler unlocks
    await repo.setWatchedStatus(user!.id, 'vetri-mugam', true);
    const watchedAfter = await repo.getWatchedMovieIds(user!.id);
    expect(watchedAfter).toContain('vetri-mugam');
    expect(canRevealLivePost(spoilerPost, true, user!.id)).toBe(true);
  });

  it('6. High-stakes prediction resolution awards +75 bonus XP on accurate verdict', async () => {
    const repo = new MockCineHubRepository();
    const before = (await repo.getCurrentUser())!.xp;
    await repo.submitPrediction('nilavum-neruppum', 'Hit', '75-150Cr');
    const resolved = await repo.resolvePredictionsForMovie('nilavum-neruppum', 'Hit');
    expect(resolved.bonusAwardedToCurrentUser).toBe(75);
    const after = (await repo.getCurrentUser())!.xp;
    expect(after).toBeGreaterThanOrEqual(before + 95);
  });
});
