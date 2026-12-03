import { describe, expect, it } from 'vitest';
import {
  DEFAULT_LEXICON,
  canRevealLivePost,
  canRevealSpoilerContent,
  computeLevelFromXp,
  computeTasteMatch,
  computeVerdictForecast,
  detectBrigading,
  detectSpoiler,
  evaluateCineDleGuess,
  evaluateConnectionsPick,
  evaluateHigherOrLower,
  findCastConnectionPath,
  getDailyPuzzleForIstDate,
  getIstDateString,
  moderateText,
  normalizeTanglish,
  pickMoviesForGroup,
  recommendMoviesForUser,
  scorePlotIn3Lines,
  scoreQuizAnswer,
  scoreTimelineSort,
  searchMoviesTamilAndTanglish,
  updateStreakForIstActivity,
} from '../src';
import type { ConnectionsPuzzle, DailyPuzzle, DiaryEntry, LivePost, Movie, MovieCredit, User } from '../src/types';

function makeMovie(overrides: Partial<Movie> & { id: string; title: string }): Movie {
  return {
    slug: overrides.id,
    tamilTitle: overrides.title,
    tanglishKeywords: [overrides.title.toLowerCase()],
    tagline: 'Sample tagline',
    year: 2024,
    decade: '2020s',
    directorId: 'dir-1',
    directorName: 'K. Elango',
    musicDirectorId: 'mus-1',
    musicDirectorName: 'Aadhav R.',
    heroId: 'act-1',
    heroName: 'Vikramaditya Raj',
    castIds: ['act-1'],
    castNames: ['Vikramaditya Raj'],
    genres: ['Action', 'Drama'],
    moodTags: ['Mass'],
    runtimeMinutes: 150,
    certification: 'UA',
    releaseDate: '2024-01-14T04:00:00+05:30',
    category: 'catalog',
    isPongalRelease: false,
    isLiveFdfs: false,
    posterTheme: { primary: '#7F1D1D', secondary: '#18181B', accent: '#F5B942', motif: 'crown' },
    synopsis: 'Sample synopsis',
    whereToWatch: { inTheatres: false, ottPlatforms: ['Sun NXT'] },
    avgRating: 4.3,
    ratingCount: 120,
    ...overrides,
  };
}

function makeUser(id: string, name: string): User {
  return {
    id,
    handle: id,
    displayName: name,
    bio: 'Tamil cinema fan',
    avatarColor: '#F5B942',
    city: 'Chennai',
    locale: 'en',
    safeMode: false,
    createdAt: '2026-01-01T00:00:00Z',
    trustScore: 0.9,
    role: 'fan',
    xp: 200,
    level: 2,
    levelTitle: 'Matinee Regular',
    streakDays: 3,
    longestStreak: 5,
    streakFreezes: 1,
    lastActiveIstDate: '2026-12-02',
    favoriteFourMovieIds: [],
    tasteProfile: {
      favoriteActors: ['Vikramaditya Raj'],
      favoriteDirectors: ['K. Elango'],
      favoriteGenres: ['Action', 'Thriller'],
      favoriteEras: ['2020s'],
    },
    badges: ['welcome_kollywood'],
    referralCode: id.toUpperCase(),
    points: 50,
    onboardingCompleted: true,
  };
}

describe('Spoiler Gating & Auto-Spoiler Detection', () => {
  it('gates spoiler reviews and live posts for unwatched viewers', () => {
    expect(canRevealSpoilerContent(true, 'u2', false, 'u1')).toBe(false);
    expect(canRevealSpoilerContent(true, 'u2', true, 'u1')).toBe(true);
    expect(canRevealSpoilerContent(true, 'u1', false, 'u1')).toBe(true);
    expect(
      canRevealLivePost({ effectiveSpoilerTag: 'contains_spoilers', userId: 'u2' }, false, 'u1')
    ).toBe(false);
  });

  it('flags plot twists while ignoring spoiler-free theatre hype', () => {
    expect(detectSpoiler('Climax-la villain is actually his twin brother and dies!').hasSpoilerSignal).toBe(true);
    expect(detectSpoiler('Interval block BGM semma mass theatre blast!').hasSpoilerSignal).toBe(false);
  });
});

describe('Tanglish Moderation & False Positives', () => {
  it('allows passionate kolaveri, mass, and thug life praise', () => {
    expect(moderateText('Anirudh BGM semmma kolaveri vibe!').action).toBe('allow');
    expect(moderateText('Interval scene pure thug life mass entry!!').action).toBe('allow');
  });

  it('normalizes leetspeak and spaced-letter evasion and blocks slurs, threats & piracy', () => {
    expect(normalizeTanglish('Semmmma m@ss').normalized).toContain('semma');
    expect(moderateText('t h e v d i y a p0d@').action).toBe('block');
    expect(moderateText('kolaveri fans I will kill you vettiduven').action).toBe('block');
    expect(moderateText('DM for HD print telegram link t.me/leak99').action).toBe('block');
    expect(moderateText('jaathi veri nonsense').action).toBe('block');
  });

  it('softens mild banter normally and hides it in Peace Mode', () => {
    expect(moderateText('poda loosu paid PR clown fans').action).toBe('soften');
    expect(
      moderateText('poda loosu paid PR clown fans', DEFAULT_LEXICON, { peaceMode: true }).action
    ).toBe('hide');
  });
});

describe('XP, Levels & IST Midnight Streak Logic', () => {
  it('computes Kollywood fan levels cleanly', () => {
    expect(computeLevelFromXp(0).title).toBe('Ticket Collector');
    expect(computeLevelFromXp(850).title).toBe('FDFS Warrior');
    expect(computeLevelFromXp(4500).title).toBe('Kollywood Legend');
  });

  it('handles IST midnight boundary (23:55 IST vs 00:05 IST next day)', () => {
    const beforeMidnight = new Date('2026-12-02T23:55:00+05:30');
    const afterMidnight = new Date('2026-12-03T00:05:00+05:30');
    expect(getIstDateString(beforeMidnight)).toBe('2026-12-02');
    expect(getIstDateString(afterMidnight)).toBe('2026-12-03');

    const res = updateStreakForIstActivity(
      {
        streakDays: 6,
        longestStreak: 6,
        streakFreezes: 0,
        lastActiveIstDate: '2026-12-02',
      },
      afterMidnight
    );
    expect(res.streakDays).toBe(7);
    expect(res.earnedFreeze).toBe(true);
    expect(res.milestoneHit).toBe(7);
  });

  it('uses an earned streak freeze gently when exactly 1 IST day is missed', () => {
    const res = updateStreakForIstActivity(
      {
        streakDays: 8,
        longestStreak: 8,
        streakFreezes: 1,
        lastActiveIstDate: '2026-12-01',
      },
      new Date('2026-12-03T10:00:00+05:30')
    );
    expect(res.usedFreeze).toBe(true);
    expect(res.streakDays).toBe(9);
    expect(res.streakFreezes).toBe(0);
  });
});

describe('Games, Puzzles & Anti-Cheat Scoring', () => {
  const m1 = makeMovie({ id: 'm1', title: 'Vetri Mugam', year: 2026, runtimeMinutes: 158 });
  const m2 = makeMovie({
    id: 'm2',
    title: 'Kaithi Night',
    year: 2019,
    directorId: 'dir-2',
    directorName: 'Lokesh V.',
    runtimeMinutes: 145,
  });

  it('evaluates Cine-dle clues accurately and rotates daily puzzles by IST date', () => {
    const res = evaluateCineDleGuess(m2, m1);
    expect(res.isCorrect).toBe(false);
    expect(res.year.direction).toBe('up');
    expect(res.director.status).toBe('miss');
    expect(res.hero.status).toBe('exact');

    const puzzles: DailyPuzzle[] = [
      {
        id: 'p1',
        dayIndex: 0,
        targetMovieId: 'm1',
        emojiClue: '🔥👑',
        tanglishHint: 'Madurai FDFS',
        tamilHint: 'மதுரை',
        plotLines: ['Line 1', 'Line 2', 'Line 3'],
        dialogueHintPrompt: 'Hint',
        dialogueOptions: ['A', 'B', 'C', 'D'],
        dialogueAnswerIndex: 0,
      },
      {
        id: 'p2',
        dayIndex: 1,
        targetMovieId: 'm2',
        emojiClue: '🌙🚛',
        tanglishHint: 'Night truck',
        tamilHint: 'இரவு',
        plotLines: ['L1', 'L2', 'L3'],
        dialogueHintPrompt: 'Hint2',
        dialogueOptions: ['A', 'B', 'C', 'D'],
        dialogueAnswerIndex: 1,
      },
    ];
    expect(getDailyPuzzleForIstDate(puzzles, '2026-12-03').id).toBe(
      getDailyPuzzleForIstDate(puzzles, '2026-12-03').id
    );
  });

  it('scores Plot-in-3-Lines, Timeline Sort, Cast Connect BFS, and Quiz anti-cheat', () => {
    expect(scorePlotIn3Lines(true, 1).xp).toBeGreaterThan(scorePlotIn3Lines(true, 3).xp);

    const map = new Map([
      ['m1', m1],
      ['m2', m2],
    ]);
    expect(scoreTimelineSort(['m2', 'm1'], map).perfect).toBe(true);

    const credits: MovieCredit[] = [
      { movieId: 'm1', personId: 'a1', role: 'hero' },
      { movieId: 'm1', personId: 'a2', role: 'supporting' },
      { movieId: 'm2', personId: 'a2', role: 'hero' },
      { movieId: 'm2', personId: 'a3', role: 'supporting' },
    ];
    const path = findCastConnectionPath('a1', 'a3', credits);
    expect(path.connected).toBe(true);
    expect(path.degrees).toBe(2);

    expect(
      scoreQuizAnswer({ selectedIndex: 1, correctIndex: 1, elapsedMs: 40 }).rejectedCheat
    ).toBe(true);
    expect(
      scoreQuizAnswer({ selectedIndex: 1, correctIndex: 1, elapsedMs: 3000 }).correct
    ).toBe(true);
  });
});

describe('Recommendations, Taste Match, Search & Verdict/Brigading', () => {
  const m1 = makeMovie({ id: 'm1', title: 'Asuran Fire', tamilTitle: 'அசுரன்', tanglishKeywords: ['asuran', 'vetri'] });
  const m2 = makeMovie({ id: 'm2', title: 'Vetri Mugam', tamilTitle: 'வெற்றி முகம்', tanglishKeywords: ['vetri', 'mugam'] });
  const m3 = makeMovie({
    id: 'm3',
    title: 'Vikramadithya',
    tamilTitle: 'விக்ரம்',
    tanglishKeywords: ['vikram', 'lokesh'],
    directorId: 'dir-2',
    directorName: 'Meera K.',
    heroId: 'act-2',
    heroName: 'Harish Kavin',
  });

  it('matches Tamil and Tanglish search queries', () => {
    expect(searchMoviesTamilAndTanglish([m1, m2, m3], 'vikram').map((m) => m.id)).toContain('m3');
    expect(searchMoviesTamilAndTanglish([m1, m2, m3], 'விக்ரம்').map((m) => m.id)).toContain('m3');
  });

  it('explains recommendations and computes Taste Match + Movie Night Picker', () => {
    const u1 = makeUser('u1', 'Karthik');
    const u2 = makeUser('u2', 'Divya');
    const entries: DiaryEntry[] = [
      {
        id: 'd1',
        userId: 'u1',
        movieId: 'm1',
        watchedDate: '2026-11-01',
        rating: 5,
        liked: true,
        rewatch: false,
        medium: 'theatre',
        tags: [],
        containsSpoilers: false,
        likesCount: 2,
        likedByUserIds: [],
        createdAt: '2026-11-01T10:00:00Z',
      },
      {
        id: 'd2',
        userId: 'u2',
        movieId: 'm1',
        watchedDate: '2026-11-02',
        rating: 4.5,
        liked: true,
        rewatch: false,
        medium: 'ott',
        tags: [],
        containsSpoilers: false,
        likesCount: 1,
        likedByUserIds: [],
        createdAt: '2026-11-02T10:00:00Z',
      },
    ];

    const recs = recommendMoviesForUser({ user: u1, movies: [m1, m2, m3], diaryEntries: entries });
    expect(recs[0].movie.id).toBe('m2');
    expect(recs[0].reason).toContain('Because you rated Asuran Fire');

    const match = computeTasteMatch('u1', 'u2', entries, [m1, m2, m3]);
    expect(match.compatibilityPct).toBeGreaterThan(80);
    expect(match.bothLoved.map((m) => m.id)).toContain('m1');

    const group = pickMoviesForGroup({ users: [u1, u2], movies: [m1, m2, m3], diaryEntries: entries });
    expect(group.map((g) => g.movie.id)).toContain('m2');
  });

  it('detects brigading and computes weighted Verdict Forecast', () => {
    const now = Date.now();
    const posts: LivePost[] = [1, 2, 3].map((i) => ({
      id: `p${i}`,
      movieId: 'm2',
      userId: `bot-${i}`,
      authorName: `Bot ${i}`,
      authorHandle: `bot${i}`,
      authorTrustScore: 0.25,
      phase: 'after_show',
      momentTag: 'general',
      authorSpoilerTag: 'spoiler_free',
      effectiveSpoilerTag: 'spoiler_free',
      autoRetaggedSpoiler: false,
      text: 'Complete disaster sleeping movie waste of money!',
      moderation: {
        action: 'allow',
        reason: 'ok',
        confidence: 0.9,
        flags: [],
        normalizedText: '',
        matchedTerms: [],
      },
      reactions: { mass: 0, goosebumps: 0, emotional: 0, boring: 5, mokkai: 5 },
      userReactions: {},
      createdAt: new Date(now - i * 60_000).toISOString(),
    }));

    const alerts = detectBrigading(posts);
    expect(alerts.length).toBe(1);

    const forecast = computeVerdictForecast({
      movieId: 'm2',
      posts,
      intervalVotes: [],
      brigadeUserIds: new Set(alerts[0].userIds),
    });
    expect(forecast.disclaimer).toBe('Early fan forecast, not an official result');
    expect(forecast.breakdown.trustAdjustmentNote).toContain('down-weighted');
  });

  it('evaluates Kollywood Connections picks and Higher/Lower comparisons', () => {
    const puzzle: ConnectionsPuzzle = {
      id: 'conn-test',
      title: 'Test Connections',
      groups: [
        { id: 'g1', title: 'LCU Films', difficulty: 'green', items: ['Kaithi', 'Vikram', 'Leo', 'Rolex'] },
        { id: 'g2', title: 'Mani Ratnam Classics', difficulty: 'yellow', items: ['Nayakan', 'Thalapathi', 'Bombay', 'Alai Payuthey'] },
        { id: 'g3', title: 'Vetrimaaran Works', difficulty: 'blue', items: ['Vada Chennai', 'Asuran', 'Viduthalai', 'Visaranai'] },
        { id: 'g4', title: 'Anirudh FDFS Anthems', difficulty: 'purple', items: ['Master', 'Jailer', 'Coolie', 'Jana Nayagan'] },
      ],
    };

    const exact = evaluateConnectionsPick(puzzle, ['Kaithi', 'Vikram', 'Leo', 'Rolex']);
    expect(exact.matchedGroup?.title).toBe('LCU Films');
    expect(exact.oneAway).toBe(false);

    const oneOff = evaluateConnectionsPick(puzzle, ['Kaithi', 'Vikram', 'Leo', 'Nayakan']);
    expect(oneOff.matchedGroup).toBeNull();
    expect(oneOff.oneAway).toBe(true);

    const mHigh = makeMovie({ id: 'a', title: 'High', avgRating: 4.6, runtimeMinutes: 175 });
    const mLow = makeMovie({ id: 'b', title: 'Low', avgRating: 3.8, runtimeMinutes: 140 });
    expect(evaluateHigherOrLower({ leftMovie: mLow, rightMovie: mHigh, metric: 'rating', guess: 'higher' }).correct).toBe(true);
    expect(evaluateHigherOrLower({ leftMovie: mHigh, rightMovie: mLow, metric: 'runtime', guess: 'higher' }).correct).toBe(false);
  });
});
