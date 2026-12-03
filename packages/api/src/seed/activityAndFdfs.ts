import {
  DEFAULT_LEXICON,
  moderateText,
  resolvePostSpoilerTag,
  type ActivityEvent,
  type DiaryEntry,
  type FollowRelation,
  type IntervalPollChoice,
  type IntervalVote,
  type InviteRecord,
  type LivePost,
  type LiveReply,
  type MomentTag,
  type MovieList,
  type Prediction,
  type ReactionEmojiType,
  type ReportAppeal,
  type ShowPhase,
  type SpoilerTag,
  type TheatreCheckin,
  type User,
} from '@cine-hub/core';
import { SEED_MOVIES } from './moviesAndPeople';

const CITIES = ['Chennai', 'Madurai', 'Coimbatore', 'Trichy', 'Salem', 'Jaffna', 'Kuala Lumpur', 'Singapore'];
const COLORS = ['#F5B942', '#38BDF8', '#FB7185', '#A78BFA', '#34D399', '#FBBF24'];

function buildUsers(): User[] {
  const named: User[] = [
    {
      id: 'user-karthik',
      handle: 'karthik_fdfs',
      displayName: 'Karthik Vela',
      bio: '4AM FDFS loyalist · LCU & Mani Ratnam classics collector.',
      avatarColor: '#F5B942',
      city: 'Chennai',
      locale: 'en',
      safeMode: false,
      createdAt: '2026-02-10T08:00:00Z',
      trustScore: 0.96,
      role: 'fan',
      xp: 920,
      level: 4,
      levelTitle: 'FDFS Warrior',
      streakDays: 6,
      longestStreak: 14,
      streakFreezes: 1,
      lastActiveIstDate: '2026-12-02',
      favoriteFourMovieIds: ['vikram', 'thalapathi', 'vada-chennai', 'maharaja'],
      tasteProfile: {
        favoriteActors: ['Kamal Haasan', 'Vijay', 'Rajinikanth'],
        favoriteDirectors: ['Lokesh Kanagaraj', 'Mani Ratnam', 'Vetrimaaran'],
        favoriteGenres: ['Action', 'Thriller', 'Drama'],
        favoriteEras: ['1990s', '2020s'],
      },
      badges: ['welcome_kollywood', 'fdfs_warrior', 'spoiler_free_hero', 'early_bird'],
      referralCode: 'KARTHIKFDFS',
      points: 185,
      onboardingCompleted: true,
    },
    {
      id: 'user-divya',
      handle: 'divya_kovai',
      displayName: 'Divya Natarajan',
      bio: 'Ilaiyaraaja + Govind Vasantha melodies & tight thrillers.',
      avatarColor: '#38BDF8',
      city: 'Coimbatore',
      locale: 'en',
      safeMode: false,
      createdAt: '2026-03-04T10:00:00Z',
      trustScore: 0.94,
      role: 'fan',
      xp: 1180,
      level: 4,
      levelTitle: 'FDFS Warrior',
      streakDays: 9,
      longestStreak: 18,
      streakFreezes: 2,
      lastActiveIstDate: '2026-12-03',
      favoriteFourMovieIds: ['meiyazhagan', '96', 'kaithi', 'anbe-sivam'],
      tasteProfile: {
        favoriteActors: ['Vijay Sethupathi', 'Karthi'],
        favoriteDirectors: ['C. Prem Kumar', 'Nithilan Swaminathan'],
        favoriteGenres: ['Thriller', 'Musical', 'Drama'],
        favoriteEras: ['1990s', '2010s', '2020s'],
      },
      badges: ['welcome_kollywood', 'spoiler_free_hero', 'peace_maker', 'streak_7'],
      referralCode: 'DIVYAKOVAI',
      points: 210,
      onboardingCompleted: true,
    },
    {
      id: 'user-arjun',
      handle: 'madurai_arjun',
      displayName: 'Arjun Pandian',
      bio: 'Madurai FDFS Makkal founder · Peace Mode always.',
      avatarColor: '#FB7185',
      city: 'Madurai',
      locale: 'tanglish',
      safeMode: false,
      createdAt: '2026-04-12T04:00:00Z',
      trustScore: 0.92,
      role: 'fan',
      xp: 740,
      level: 3,
      levelTitle: 'Interval Analyst',
      streakDays: 5,
      longestStreak: 11,
      streakFreezes: 1,
      lastActiveIstDate: '2026-12-03',
      favoriteFourMovieIds: ['baashha', 'ghilli', 'asuran', 'vikram'],
      tasteProfile: {
        favoriteActors: ['Rajinikanth', 'Vijay', 'Dhanush'],
        favoriteDirectors: ['Vetrimaaran', 'Lokesh Kanagaraj'],
        favoriteGenres: ['Action', 'Family'],
        favoriteEras: ['2000s', '2020s'],
      },
      badges: ['welcome_kollywood', 'fdfs_warrior', 'peace_maker'],
      referralCode: 'MADURAIARJUN',
      points: 165,
      onboardingCompleted: true,
    },
    {
      id: 'user-priya',
      handle: 'priya_bgm',
      displayName: 'Priya Sundar',
      bio: 'Community Moderator & Kollywood soundtrack archivist.',
      avatarColor: '#A78BFA',
      city: 'Singapore',
      locale: 'ta',
      safeMode: true,
      createdAt: '2026-01-20T08:00:00Z',
      trustScore: 0.98,
      role: 'moderator',
      xp: 1640,
      level: 5,
      levelTitle: 'Box-Office Oracle',
      streakDays: 14,
      longestStreak: 22,
      streakFreezes: 2,
      lastActiveIstDate: '2026-12-03',
      favoriteFourMovieIds: ['alai-payuthey', 'bombay', 'ponniyin-selvan-1', 'pariyerum-perumal'],
      tasteProfile: {
        favoriteActors: ['Kamal Haasan', 'R. Madhavan'],
        favoriteDirectors: ['Mani Ratnam', 'Mari Selvaraj'],
        favoriteGenres: ['Musical', 'Romance', 'Drama'],
        favoriteEras: ['1990s', '2020s'],
      },
      badges: ['welcome_kollywood', 'spoiler_free_hero', 'peace_maker', 'music_maestro', 'streak_7'],
      referralCode: 'PRIYAMOD',
      points: 290,
      onboardingCompleted: true,
    },
  ];

  for (let i = 5; i <= 26; i++) {
    const m = SEED_MOVIES[i % SEED_MOVIES.length];
    named.push({
      id: `user-fan-${i}`,
      handle: `kolly_fan_${i}`,
      displayName: `Rasigar ${i}`,
      bio: `Tamil movie buff from ${CITIES[i % CITIES.length]}`,
      avatarColor: COLORS[i % COLORS.length],
      city: CITIES[i % CITIES.length],
      locale: i % 3 === 0 ? 'ta' : i % 2 === 0 ? 'tanglish' : 'en',
      safeMode: false,
      createdAt: '2026-06-15T10:00:00Z',
      trustScore: 0.85,
      role: 'fan',
      xp: 120 + i * 38,
      level: 2 + (i % 4),
      levelTitle: i % 2 === 0 ? 'Interval Analyst' : 'Matinee Regular',
      streakDays: 1 + (i % 8),
      longestStreak: 4 + (i % 12),
      streakFreezes: 1,
      lastActiveIstDate: '2026-12-02',
      favoriteFourMovieIds: [m.id, 'vikram', 'kaithi', 'maharaja'],
      tasteProfile: {
        favoriteActors: [m.heroName],
        favoriteDirectors: [m.directorName],
        favoriteGenres: m.genres,
        favoriteEras: ['2010s', '2020s'],
      },
      badges: ['welcome_kollywood'],
      referralCode: `FAN${i}HUB`,
      points: 30 + i * 5,
      onboardingCompleted: true,
    });
  }

  for (let b = 1; b <= 4; b++) {
    named.push({
      id: `user-bot-${b}`,
      handle: `fresh_acc_${900 + b}`,
      displayName: `New Acc ${900 + b}`,
      bio: 'Just joined',
      avatarColor: '#94A3B8',
      city: 'Chennai',
      locale: 'en',
      safeMode: false,
      createdAt: '2026-12-03T04:10:00Z',
      trustScore: 0.25,
      isFlaggedSuspicious: true,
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
      referralCode: `BOT90${b}`,
      points: 0,
      onboardingCompleted: false,
    });
  }

  return named;
}

export const SEED_USERS: User[] = buildUsers();

const DIARY_REVIEWS = [
  'Anirudh BGM theatre-la semma kolaveri! Interval block standing ovation material.',
  'அருமையான திரைக்கதை மற்றும் பின்னணி இசை. குடும்பத்துடன் பார்க்கலாம்!',
  'Meiyazhagan feels like a warm hug — Govind Vasantha strings stay with you for days.',
  'Vetrimaaran raw storytelling hits straight to the soul. Zero wasted frames.',
  'Maharaja screenplay structure is pure genius — don’t read spoilers before watching!',
  'SPOILER: Climax-la the dustbin Lakshmi reveal and Anurag Kashyap twist left the theatre stunned!',
  'Rewatched Thalapathi again — Ilaiyaraaja’s Rakkamma & Sunset frame are timeless.',
  'Lubber Pandhu gully cricket rivalry + Sean Roldan folk vibe = 100% theatre joy.',
];

function buildDiaryEntries(): DiaryEntry[] {
  const entries: DiaryEntry[] = [];
  const realUsers = SEED_USERS.filter((u) => !u.isFlaggedSuspicious);
  const mediums: DiaryEntry['medium'][] = ['theatre', 'ott', 'home'];
  const ratings = [4.0, 4.5, 5.0, 4.5, 3.5, 5.0, 4.0, 3.0];

  // Give primary user 18 rich diary logs across real films (leaving jana-nayagan unwatched so Spoiler Shield is visible!)
  for (let k = 0; k < 18; k++) {
    const movie = SEED_MOVIES[(k + 5) % SEED_MOVIES.length];
    const month = String(1 + (k % 11)).padStart(2, '0');
    const day = String(3 + ((k * 3) % 24)).padStart(2, '0');
    const review = DIARY_REVIEWS[k % DIARY_REVIEWS.length];
    entries.push({
      id: `diary-k-${k + 1}`,
      userId: 'user-karthik',
      movieId: movie.id,
      watchedDate: `2026-${month}-${day}`,
      rating: ratings[k % ratings.length],
      liked: k % 4 !== 3,
      rewatch: k % 5 === 0,
      medium: mediums[k % mediums.length],
      theatreOrPlatform: k % 3 === 0 ? 'Sathyam Cinemas' : movie.whereToWatch.ottPlatforms[0],
      companions: k % 2 === 0 ? ['@divya_kovai', '@madurai_arjun'] : [],
      tags: [movie.genres[0], movie.decade],
      reviewText: review,
      containsSpoilers: review.startsWith('SPOILER'),
      likesCount: 4 + (k % 9),
      likedByUserIds: ['user-divya', 'user-arjun'],
      createdAt: `2026-${month}-${day}T18:30:00+05:30`,
    });
  }

  for (let i = 0; i < 310; i++) {
    const user = realUsers[(i + 1) % realUsers.length];
    const movie = SEED_MOVIES[i % SEED_MOVIES.length];
    const month = String(1 + (i % 12)).padStart(2, '0');
    const day = String(1 + (i % 27)).padStart(2, '0');
    const review = i % 2 === 0 ? DIARY_REVIEWS[i % DIARY_REVIEWS.length] : undefined;
    entries.push({
      id: `diary-seed-${i + 1}`,
      userId: user.id,
      movieId: movie.id,
      watchedDate: `2026-${month}-${day}`,
      rating: ratings[i % ratings.length],
      liked: i % 3 !== 0,
      rewatch: i % 7 === 0,
      medium: mediums[i % mediums.length],
      theatreOrPlatform: i % 3 === 0 ? 'Rohini Silver Screens' : movie.whereToWatch.ottPlatforms[0],
      tags: [movie.genres[0]],
      reviewText: review,
      containsSpoilers: Boolean(review?.startsWith('SPOILER')),
      likesCount: i % 14,
      likedByUserIds: [],
      createdAt: `2026-${month}-${day}T14:00:00+05:30`,
    });
  }

  return entries.sort((a, b) => b.watchedDate.localeCompare(a.watchedDate));
}

export const SEED_DIARY_ENTRIES: DiaryEntry[] = buildDiaryEntries();

export const SEED_LISTS: MovieList[] = [
  {
    id: 'list-lcu-universe',
    ownerUserId: 'user-karthik',
    ownerName: 'Karthik Vela',
    title: 'Lokesh Cinematic Universe & High-Octane Action',
    description: 'From Kaithi’s biryani night to Vikram, Leo & Coolie — essential adrenaline.',
    ranked: true,
    isEditorial: true,
    collaboratorIds: ['user-arjun'],
    items: [
      { movieId: 'kaithi', note: 'Zero songs, non-stop 4-hour night tension', rank: 1 },
      { movieId: 'vikram', note: 'Interval mask reveal & Rolex finale', rank: 2 },
      { movieId: 'leo', note: 'Coffee shop action choreography', rank: 3 },
      { movieId: 'coolie', note: 'Rajini in pure Lokesh mode', rank: 4 },
    ],
    likesCount: 284,
    createdAt: '2026-11-10T10:00:00Z',
  },
  {
    id: 'list-2024-26-essentials',
    ownerUserId: 'user-divya',
    ownerName: 'Divya Natarajan',
    title: '2024–2026 Tamil Cinema Must-Watches',
    description: 'Word-of-mouth gems and massive theatre spectacles from the past 3 years.',
    ranked: false,
    isEditorial: true,
    collaboratorIds: [],
    items: [
      { movieId: 'maharaja', note: 'Masterclass nonlinear screenplay', rank: 1 },
      { movieId: 'meiyazhagan', note: 'Pure warmth & nostalgia', rank: 2 },
      { movieId: 'amaran', note: 'Heart-wrenching valor', rank: 3 },
      { movieId: 'lubber-pandhu', note: 'Joyful gully cricket rivalry', rank: 4 },
    ],
    likesCount: 236,
    createdAt: '2026-11-14T12:00:00Z',
  },
  {
    id: 'list-mani-ratnam-classics',
    ownerUserId: 'user-priya',
    ownerName: 'Priya Sundar',
    title: 'Mani Ratnam × Ilaiyaraaja & A. R. Rahman',
    description: 'Timeless frames and immortal scores across 4 decades.',
    ranked: true,
    isEditorial: true,
    collaboratorIds: [],
    items: [
      { movieId: 'nayakan', note: 'Kamal Haasan’s monumental Velu Naicker', rank: 1 },
      { movieId: 'thalapathi', note: 'Surya & Deva under golden sunsets', rank: 2 },
      { movieId: 'bombay', note: 'ARR’s towering emotional symphony', rank: 3 },
      { movieId: 'alai-payuthey', note: 'Every train ride feels like Karthik & Shakti', rank: 4 },
    ],
    likesCount: 312,
    createdAt: '2026-11-20T09:00:00Z',
  },
  {
    id: 'list-vetri-social-epics',
    ownerUserId: 'user-arjun',
    ownerName: 'Arjun Pandian',
    title: 'Raw & Unflinching Tamil Drama',
    description: 'Gritty, fearless cinema from Vetrimaaran, Mari Selvaraj & Selvaraghavan.',
    ranked: false,
    isEditorial: true,
    collaboratorIds: [],
    items: [
      { movieId: 'vada-chennai', note: 'North Madras saga for the ages', rank: 1 },
      { movieId: 'asuran', note: 'Sivasamy’s roar in the climax', rank: 2 },
      { movieId: 'pariyerum-perumal', note: 'Deeply moving & vital', rank: 3 },
      { movieId: 'pudhupettai', note: 'Kokki Kumar & Yuvan’s cult BGM', rank: 4 },
    ],
    likesCount: 198,
    createdAt: '2026-11-25T15:00:00Z',
  },
];

export const SEED_FOLLOWS: FollowRelation[] = [
  { followerId: 'user-karthik', targetType: 'user', targetId: 'user-divya', createdAt: '2026-10-01T10:00:00Z' },
  { followerId: 'user-karthik', targetType: 'user', targetId: 'user-arjun', createdAt: '2026-10-02T10:00:00Z' },
  { followerId: 'user-karthik', targetType: 'person', targetId: 'dir-lokesh', createdAt: '2026-10-05T10:00:00Z' },
  { followerId: 'user-karthik', targetType: 'club', targetId: 'club-chennai-bgm', createdAt: '2026-10-06T10:00:00Z' },
];

export const SEED_ACTIVITY: ActivityEvent[] = [
  {
    id: 'act-1',
    actorUserId: 'user-divya',
    actorName: 'Divya Natarajan',
    actorHandle: 'divya_kovai',
    type: 'diary_log',
    movieId: 'meiyazhagan',
    summary: 'logged Meiyazhagan (5.0★) · “One of the warmest Tamil films ever made”',
    createdAt: '2026-12-03T10:15:00+05:30',
  },
  {
    id: 'act-2',
    actorUserId: 'user-arjun',
    actorName: 'Arjun Pandian',
    actorHandle: 'madurai_arjun',
    type: 'game_win',
    summary: 'solved Kollywood Connections with 0 mistakes 🟩🟨🟦🟪 (+90 XP)',
    createdAt: '2026-12-03T09:30:00+05:30',
  },
  {
    id: 'act-3',
    actorUserId: 'user-priya',
    actorName: 'Priya Sundar',
    actorHandle: 'priya_bgm',
    type: 'list_created',
    targetId: 'list-mani-ratnam-classics',
    summary: 'curated "Mani Ratnam × Ilaiyaraaja & A. R. Rahman"',
    createdAt: '2026-12-02T20:00:00+05:30',
  },
];

function buildLivePosts(): LivePost[] {
  const posts: LivePost[] = [];
  const baseMs = new Date('2026-12-03T11:30:00+05:30').getTime();
  const realUsers = SEED_USERS.filter((u) => !u.isFlaggedSuspicious);

  const templates: Array<{
    movieId: string;
    text: string;
    phase: ShowPhase;
    momentTag: MomentTag;
    spoilerTag: SpoilerTag;
    starRating: number;
    reactions: Record<ReactionEmojiType, number>;
  }> = [
    { movieId: 'jana-nayagan', text: '4AM FDFS Rohini theatre confetti blast!! Anirudh intro BGM semma mass 🔥', phase: 'before_show', momentTag: 'intro', spoilerTag: 'spoiler_free', starRating: 5, reactions: { mass: 42, goosebumps: 36, emotional: 3, boring: 0, mokkai: 0 } },
    { movieId: 'jana-nayagan', text: 'Anirudh kolaveri performance during the title card! Speakers shaking literally.', phase: 'intro', momentTag: 'bgm', spoilerTag: 'spoiler_free', starRating: 5, reactions: { mass: 48, goosebumps: 41, emotional: 2, boring: 0, mokkai: 0 } },
    { movieId: 'jana-nayagan', text: 'Interval block is pure thug life sambavam!! Nobody sat down for 5 minutes.', phase: 'interval', momentTag: 'interval_block', spoilerTag: 'spoiler_free', starRating: 5, reactions: { mass: 56, goosebumps: 51, emotional: 4, boring: 1, mokkai: 0 } },
    { movieId: 'jana-nayagan', text: 'இடைவேளை காட்சி சும்மா தெறிக்க விட்டுட்டாங்க! வினோத் எழுத்து அருமை.', phase: 'interval', momentTag: 'interval_block', spoilerTag: 'spoiler_free', starRating: 5, reactions: { mass: 34, goosebumps: 29, emotional: 3, boring: 0, mokkai: 0 } },
    { movieId: 'jana-nayagan', text: 'SPOILER: In the interval twist, Bobby Deol’s character reveals the hidden 1996 file!', phase: 'interval', momentTag: 'interval_block', spoilerTag: 'contains_spoilers', starRating: 5, reactions: { mass: 26, goosebumps: 33, emotional: 4, boring: 0, mokkai: 0 } },
    { movieId: 'jana-nayagan', text: 'Climax speech + final fight elevation = 100/100 FDFS celebration! Go watch!', phase: 'after_show', momentTag: 'climax', spoilerTag: 'spoiler_free', starRating: 5, reactions: { mass: 62, goosebumps: 54, emotional: 18, boring: 1, mokkai: 0 } },
    { movieId: 'parasakthi', text: '1960s Madras production design looks authentic! Sudha Kongara sets the mood right from frame 1.', phase: 'intro', momentTag: 'intro', spoilerTag: 'spoiler_free', starRating: 4.5, reactions: { mass: 19, goosebumps: 26, emotional: 8, boring: 0, mokkai: 0 } },
    { movieId: 'parasakthi', text: 'ஜி. வி. பிரகாஷ் பின்னணி இசை சும்மா மிரட்டல்! சிவகார்த்திகேயன் அசத்தல்.', phase: 'interval', momentTag: 'bgm', spoilerTag: 'spoiler_free', starRating: 4.5, reactions: { mass: 24, goosebumps: 28, emotional: 11, boring: 1, mokkai: 0 } },
    { movieId: 'parasakthi', text: 'Second half courtroom sequence hits deep emotionally. Ravi Mohan shines too.', phase: 'post_interval', momentTag: 'general', spoilerTag: 'spoiler_free', starRating: 4.5, reactions: { mass: 15, goosebumps: 22, emotional: 31, boring: 1, mokkai: 0 } },
    { movieId: 'parasakthi', text: 'SPOILER: In the climax twist, the two brothers reunite on the assembly steps!', phase: 'climax', momentTag: 'climax', spoilerTag: 'contains_spoilers', starRating: 4.5, reactions: { mass: 19, goosebumps: 31, emotional: 19, boring: 0, mokkai: 0 } },
  ];

  for (let i = 0; i < 208; i++) {
    const tpl = templates[i % templates.length];
    const author = realUsers[i % realUsers.length];
    const text = i >= templates.length ? `${tpl.text} [${author.city} #${Math.floor(i / templates.length)}]` : tpl.text;
    const mod = moderateText(text, DEFAULT_LEXICON);
    const spoilerRes = resolvePostSpoilerTag(tpl.spoilerTag, text);

    posts.push({
      id: `live-seed-${i + 1}`,
      movieId: tpl.movieId,
      userId: author.id,
      authorName: author.displayName,
      authorHandle: author.handle,
      authorTrustScore: author.trustScore,
      phase: tpl.phase,
      momentTag: tpl.momentTag,
      authorSpoilerTag: tpl.spoilerTag,
      effectiveSpoilerTag: spoilerRes.effectiveTag,
      autoRetaggedSpoiler: spoilerRes.autoRetagged,
      spoilerReason: spoilerRes.spoilerReason,
      text,
      starRating: tpl.starRating,
      moderation: mod,
      reactions: { ...tpl.reactions },
      userReactions: {},
      createdAt: new Date(baseMs - i * 3 * 60_000).toISOString(),
    });
  }

  const specials = [
    { userId: 'user-bot-1', movieId: 'jana-nayagan', text: 'Complete disaster sleeping movie waste of money!!', mins: 5 },
    { userId: 'user-bot-2', movieId: 'jana-nayagan', text: 'Complete disaster sleeping movie waste of money!!', mins: 4 },
    { userId: 'user-bot-3', movieId: 'jana-nayagan', text: 'Complete disaster sleeping movie waste of money!!', mins: 3 },
    { userId: 'user-bot-4', movieId: 'jana-nayagan', text: 'Complete disaster sleeping movie waste of money!!', mins: 2 },
    { userId: 'user-bot-1', movieId: 'jana-nayagan', text: 'DM for HD print telegram link t.me/fakeleak99', mins: 12 },
    { userId: 'user-bot-2', movieId: 'parasakthi', text: 'otha baadu fans praising this film', mins: 16 },
    { userId: 'user-bot-3', movieId: 'jana-nayagan', text: 'poda loosu paid PR clown fans overhyping everything', mins: 20 },
  ];

  specials.forEach((sp, idx) => {
    const author = SEED_USERS.find((u) => u.id === sp.userId) ?? SEED_USERS[0];
    posts.push({
      id: `live-special-${idx + 1}`,
      movieId: sp.movieId,
      userId: author.id,
      authorName: author.displayName,
      authorHandle: author.handle,
      authorTrustScore: author.trustScore,
      phase: 'after_show',
      momentTag: 'general',
      authorSpoilerTag: 'spoiler_free',
      effectiveSpoilerTag: 'spoiler_free',
      autoRetaggedSpoiler: false,
      text: sp.text,
      moderation: moderateText(sp.text, DEFAULT_LEXICON),
      reactions: { mass: 0, goosebumps: 0, emotional: 0, boring: 2, mokkai: 2 },
      userReactions: {},
      createdAt: new Date(baseMs - sp.mins * 60_000).toISOString(),
    });
  });

  return posts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export const SEED_LIVE_POSTS: LivePost[] = buildLivePosts();

export const SEED_LIVE_REPLIES: LiveReply[] = [
  {
    id: 'lrep-1',
    postId: SEED_LIVE_POSTS[0]?.id ?? 'live-seed-1',
    movieId: 'jana-nayagan',
    userId: 'user-divya',
    authorName: 'Divya Natarajan',
    authorHandle: 'divya_kovai',
    text: 'Same vibe in Kovai Broadway theatre! Sound mixing is crisp.',
    moderation: moderateText('Same vibe in Kovai Broadway theatre! Sound mixing is crisp.'),
    createdAt: '2026-12-03T11:20:00+05:30',
  },
];

export const SEED_INTERVAL_VOTES: IntervalVote[] = [
  ...Array.from({ length: 18 }, (_, i) => ({
    id: `iv-jn-${i}`,
    movieId: 'jana-nayagan',
    userId: `seed-voter-${i}`,
    choice: (i < 13 ? 'mass' : i < 17 ? 'good' : 'average') as IntervalPollChoice,
    createdAt: '2026-12-03T07:30:00+05:30',
  })),
  ...Array.from({ length: 14 }, (_, i) => ({
    id: `iv-ps-${i}`,
    movieId: 'parasakthi',
    userId: `seed-voter-ps-${i}`,
    choice: (i < 6 ? 'mass' : i < 12 ? 'good' : 'average') as IntervalPollChoice,
    createdAt: '2026-12-03T08:30:00+05:30',
  })),
];

export const SEED_CHECKINS: TheatreCheckin[] = [
  { id: 'chk-1', movieId: 'jana-nayagan', userId: 'user-karthik', theatreName: 'Rohini Silver Screens', city: 'Chennai', showLabel: '4:00 AM FDFS', createdAt: '2026-12-03T03:45:00+05:30' },
  { id: 'chk-2', movieId: 'jana-nayagan', userId: 'user-arjun', theatreName: 'Vetri Cinemas', city: 'Madurai', showLabel: '4:00 AM FDFS', createdAt: '2026-12-03T03:50:00+05:30' },
  { id: 'chk-3', movieId: 'jana-nayagan', userId: 'user-divya', theatreName: 'Broadway Cinemas', city: 'Coimbatore', showLabel: '7:30 AM Morning', createdAt: '2026-12-03T07:15:00+05:30' },
  { id: 'chk-4', movieId: 'parasakthi', userId: 'user-fan-5', theatreName: 'Sathyam Cinemas', city: 'Chennai', showLabel: '9:00 AM Show', createdAt: '2026-12-03T08:45:00+05:30' },
];

export const SEED_INVITES: InviteRecord[] = [
  { id: 'inv-1', inviterUserId: 'user-arjun', clubId: 'club-vaigai-rasigar', code: 'MADURAI-FDFS', clicks: 94, conversions: 68, createdAt: '2026-11-01T08:00:00Z' },
  { id: 'inv-2', inviterUserId: 'user-karthik', clubId: 'club-chennai-bgm', code: 'CHENNAI-LCU', clicks: 71, conversions: 54, createdAt: '2026-11-05T08:00:00Z' },
];

export const SEED_PREDICTIONS: Prediction[] = (() => {
  const rows: Prediction[] = [
    { id: 'pred-1', movieId: 'sardar-2', userId: 'user-karthik', predictedVerdict: 'Blockbuster', collectionBand: '150Cr+', resolved: false, createdAt: '2026-12-01T10:00:00Z' },
    { id: 'pred-2', movieId: 'jana-nayagan', userId: 'user-divya', predictedVerdict: 'Blockbuster', collectionBand: '150Cr+', pointsAwarded: 75, resolved: true, createdAt: '2026-11-28T10:00:00Z' },
  ];
  const targets = [
    { id: 'jana-nayagan', dist: ['Blockbuster', 'Blockbuster', 'Blockbuster', 'Hit', 'Blockbuster', 'Hit', 'Average'] as const, band: '150Cr+' as const },
    { id: 'parasakthi', dist: ['Hit', 'Blockbuster', 'Hit', 'Blockbuster', 'Hit', 'Average', 'Hit'] as const, band: '75-150Cr' as const },
    { id: 'karuppu', dist: ['Hit', 'Blockbuster', 'Hit', 'Average', 'Hit', 'Blockbuster'] as const, band: '75-150Cr' as const },
    { id: 'sardar-2', dist: ['Blockbuster', 'Hit', 'Hit', 'Blockbuster', 'Hit', 'Average'] as const, band: '150Cr+' as const },
    { id: 'vaa-vaathiyaar', dist: ['Hit', 'Average', 'Hit', 'Blockbuster', 'Hit', 'Average'] as const, band: '75-150Cr' as const },
    { id: 'coolie', dist: ['Blockbuster', 'Hit', 'Blockbuster', 'Hit'] as const, band: '150Cr+' as const },
    { id: 'thug-life', dist: ['Hit', 'Average', 'Hit', 'Hit'] as const, band: '150Cr+' as const },
    { id: 'retro', dist: ['Hit', 'Blockbuster', 'Hit', 'Hit'] as const, band: '75-150Cr' as const },
  ];
  let idx = 3;
  for (const t of targets) {
    t.dist.forEach((verdict, i) => {
      rows.push({
        id: `pred-seed-${idx++}`,
        movieId: t.id,
        userId: `user-fan-${5 + i}`,
        predictedVerdict: verdict,
        collectionBand: t.band,
        resolved: false,
        createdAt: '2026-11-29T10:00:00Z',
      });
    });
  }
  return rows;
})();

export const SEED_REPORTS: ReportAppeal[] = [
  {
    id: 'rep-1',
    targetType: 'post',
    targetId: 'live-special-7',
    movieId: 'jana-nayagan',
    userId: 'user-fan-5',
    kind: 'appeal',
    reason: 'Tanglish banter between friends, no personal abuse meant.',
    status: 'pending',
    createdAt: '2026-12-03T11:10:00+05:30',
  },
];
