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
      bio: '4AM FDFS loyalist · Madurai & Chennai theatre acoustics nerd.',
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
      favoriteFourMovieIds: ['vetri-mugam', 'marudham-1994', 'nilavum-neruppum', 'mylapore-raaga'],
      tasteProfile: {
        favoriteActors: ['Vikramaditya Raj', 'Pasupathi Vel'],
        favoriteDirectors: ['K. Elango', 'Meera Krishnan'],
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
      bio: '90s Ilaiyaraaja/Deva melodies + tight thriller fan.',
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
      favoriteFourMovieIds: ['nilavum-neruppum', 'kaveri-blues', 'dhanushkodi-signal', 'marudham-1994'],
      tasteProfile: {
        favoriteActors: ['Harish Kavin', 'Nila Selvan'],
        favoriteDirectors: ['Meera Krishnan', 'Praveen Bharathi'],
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
      bio: 'Vaigai FDFS Makkal founder · Peace Mode always.',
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
      favoriteFourMovieIds: ['vetri-mugam', 'vaigai-puyal', 'kaalai-vaasal', 'marudham-1994'],
      tasteProfile: {
        favoriteActors: ['Vikramaditya Raj', 'Aravind Swaminathan'],
        favoriteDirectors: ['K. Elango', 'Senthil Kumaravel'],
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
      favoriteFourMovieIds: ['mylapore-raaga', 'vinyl-mazhai', 'idhayam-2099', 'kaveri-blues'],
      tasteProfile: {
        favoriteActors: ['Kiran Ashwin', 'Nila Selvan'],
        favoriteDirectors: ['Praveen Bharathi'],
        favoriteGenres: ['Musical', 'Romance', 'Drama'],
        favoriteEras: ['1990s', '2020s'],
      },
      badges: ['welcome_kollywood', 'spoiler_free_hero', 'peace_maker', 'music_maestro', 'streak_7'],
      referralCode: 'PRIYAMOD',
      points: 290,
      onboardingCompleted: true,
    },
  ];

  // Add 22 regular diaspora & TN fans + 4 low-trust brigade test accounts = 30 users total
  for (let i = 5; i <= 26; i++) {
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
      favoriteFourMovieIds: [SEED_MOVIES[i % SEED_MOVIES.length].id],
      tasteProfile: {
        favoriteActors: [SEED_MOVIES[i % SEED_MOVIES.length].heroName],
        favoriteDirectors: [SEED_MOVIES[i % SEED_MOVIES.length].directorName],
        favoriteGenres: SEED_MOVIES[i % SEED_MOVIES.length].genres,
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
  'Theatre-la BGM kolaveri level! Interval block standing ovation material.',
  'அருமையான திரைக்கதை மற்றும் பின்னணி இசை. குடும்பத்துடன் பார்க்கலாம்!',
  'First half konjam slow-aa irundhaalum second half elevation thookiduchu.',
  'Pure 90s nostalgia — Deva-style percussion hits straight to the heart.',
  'Tight thriller with zero forced songs. Watch it in a quiet theatre.',
  'SPOILER: Climax-la villain turns out to be the missing brother from 1998!',
  'Rewatched for the third time on Sun NXT — the interval dialogue still gives goosebumps.',
  'Konjam overhype felt in the middle comedy track, otherwise solid weekend watch.',
];

function buildDiaryEntries(): DiaryEntry[] {
  const entries: DiaryEntry[] = [];
  const realUsers = SEED_USERS.filter((u) => !u.isFlaggedSuspicious);
  const mediums: DiaryEntry['medium'][] = ['theatre', 'ott', 'home'];
  const ratings = [3.5, 4.0, 4.5, 5.0, 3.0, 4.5, 4.0, 2.5];

  // Give primary demo user 'user-karthik' 18 rich logs across 2026 & decades for heatmap + Wrapped
  for (let k = 0; k < 18; k++) {
    const movie = SEED_MOVIES[(k + 5) % SEED_MOVIES.length]; // leave vetri-mugam unwatched initially so Spoiler Shield shines!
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
      theatreOrPlatform: k % 3 === 0 ? 'Rohini Silver Screens' : movie.whereToWatch.ottPlatforms[0],
      companions: k % 2 === 0 ? ['@divya_kovai', '@madurai_arjun'] : [],
      tags: [movie.genres[0], movie.decade],
      reviewText: review,
      containsSpoilers: review.startsWith('SPOILER'),
      likesCount: 4 + (k % 9),
      likedByUserIds: ['user-divya', 'user-arjun'],
      createdAt: `2026-${month}-${day}T18:30:00+05:30`,
    });
  }

  // Generate 310 more diary entries across the remaining 25 real fans -> 328 total diary entries!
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
      theatreOrPlatform: i % 3 === 0 ? 'Sathyam Cinemas' : movie.whereToWatch.ottPlatforms[0],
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
    id: 'list-pongal-specials',
    ownerUserId: 'user-priya',
    ownerName: 'Priya Sundar',
    title: 'Pongal Specials & Family Crowd-Pleasers',
    description: 'Essential festival entertainers that turn theatres into Thiruvizha.',
    ranked: false,
    isEditorial: true,
    collaboratorIds: ['user-karthik'],
    items: [
      { movieId: 'kaalai-vaasal', note: 'Pollachi drums + 3 brothers reunion', rank: 1 },
      { movieId: 'pongal-parambarai', note: 'Non-stop Pongal comedy chaos', rank: 2 },
      { movieId: 'pollachi-thiruvizha', note: 'Heartwarming joint-family climax', rank: 3 },
      { movieId: 'nellai-halwa', note: 'Classic Sunday afternoon rewatch', rank: 4 },
    ],
    likesCount: 148,
    createdAt: '2026-11-10T10:00:00Z',
  },
  {
    id: 'list-underrated-gems',
    ownerUserId: 'user-divya',
    ownerName: 'Divya Natarajan',
    title: 'Underrated Kollywood Gems',
    description: 'Brilliant scripts that deserve way more love on your watchlist.',
    ranked: true,
    isEditorial: true,
    collaboratorIds: [],
    items: [
      { movieId: 'marudham-1994', note: 'Pasupathi career-defining turn', rank: 1 },
      { movieId: 'dhanushkodi-signal', note: 'Atmospheric coastal mystery', rank: 2 },
      { movieId: 'kaveri-blues', note: 'Soulful indie drama', rank: 3 },
      { movieId: 'pamban-bridge', note: 'Edge-of-seat bridge standoff', rank: 4 },
    ],
    likesCount: 112,
    createdAt: '2026-11-14T12:00:00Z',
  },
  {
    id: 'list-90s-rivalry',
    ownerUserId: 'user-karthik',
    ownerName: 'Karthik Vela',
    title: '90s Mass & Classics Marathon',
    description: 'Celebrating the golden 90s theatre magic and Deva percussion.',
    ranked: true,
    isEditorial: true,
    collaboratorIds: ['user-arjun'],
    items: [
      { movieId: 'marudham-1994', note: 'Unmatched interval block', rank: 1 },
      { movieId: '90s-raja', note: 'Pure swagger & comedy', rank: 2 },
      { movieId: 'mylapore-raaga', note: 'Timeless Carnatic fusion', rank: 3 },
      { movieId: 'kanchipuram-silk', note: 'Every family loved this', rank: 4 },
    ],
    likesCount: 94,
    createdAt: '2026-11-20T09:00:00Z',
  },
  {
    id: 'list-best-bgm',
    ownerUserId: 'user-priya',
    ownerName: 'Priya Sundar',
    title: 'Best BGM Films (Speaker-Shaking Scores)',
    description: 'Soundtracks that turn a 4AM screening into an electric concert.',
    ranked: false,
    isEditorial: true,
    collaboratorIds: [],
    items: [
      { movieId: 'vetri-mugam', note: 'Thamanathan Parai + brass theme', rank: 1 },
      { movieId: 'nilavum-neruppum', note: 'Aadhav oceanic synth pulse', rank: 2 },
      { movieId: 'idhayam-2099', note: 'Carnatic meets cyberpunk vinyl', rank: 3 },
      { movieId: 'vikramadithan', note: 'Roaring elevation BGM', rank: 4 },
    ],
    likesCount: 176,
    createdAt: '2026-11-25T15:00:00Z',
  },
];

export const SEED_FOLLOWS: FollowRelation[] = [
  { followerId: 'user-karthik', targetType: 'user', targetId: 'user-divya', createdAt: '2026-10-01T10:00:00Z' },
  { followerId: 'user-karthik', targetType: 'user', targetId: 'user-arjun', createdAt: '2026-10-02T10:00:00Z' },
  { followerId: 'user-karthik', targetType: 'person', targetId: 'dir-elango', createdAt: '2026-10-05T10:00:00Z' },
  { followerId: 'user-karthik', targetType: 'club', targetId: 'club-chennai-bgm', createdAt: '2026-10-06T10:00:00Z' },
];

export const SEED_ACTIVITY: ActivityEvent[] = [
  {
    id: 'act-1',
    actorUserId: 'user-divya',
    actorName: 'Divya Natarajan',
    actorHandle: 'divya_kovai',
    type: 'diary_log',
    movieId: 'nilavum-neruppum',
    summary: 'logged Nilavum Neruppum (4.5★) · Theatre at Broadway Cinemas',
    createdAt: '2026-12-03T10:15:00+05:30',
  },
  {
    id: 'act-2',
    actorUserId: 'user-arjun',
    actorName: 'Arjun Pandian',
    actorHandle: 'madurai_arjun',
    type: 'game_win',
    summary: 'solved Daily Cine-dle in 3/6 tries 🔥 (+85 XP)',
    createdAt: '2026-12-03T09:30:00+05:30',
  },
  {
    id: 'act-3',
    actorUserId: 'user-priya',
    actorName: 'Priya Sundar',
    actorHandle: 'priya_bgm',
    type: 'list_created',
    targetId: 'list-best-bgm',
    summary: 'curated "Best BGM Films (Speaker-Shaking Scores)"',
    createdAt: '2026-12-02T20:00:00+05:30',
  },
];

// 215+ Live FDFS Posts (including spoilers, auto-retagged spoilers, mild banter, abuse, piracy, brigading)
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
    { movieId: 'vetri-mugam', text: '4AM FDFS Rohini theatre confetti blast!! Semma mass title card 🔥', phase: 'before_show', momentTag: 'intro', spoilerTag: 'spoiler_free', starRating: 5, reactions: { mass: 34, goosebumps: 28, emotional: 2, boring: 0, mokkai: 0 } },
    { movieId: 'vetri-mugam', text: 'Thamanathan BGM kolaveri performance! Speakers shaking literally.', phase: 'intro', momentTag: 'bgm', spoilerTag: 'spoiler_free', starRating: 5, reactions: { mass: 41, goosebumps: 37, emotional: 1, boring: 0, mokkai: 0 } },
    { movieId: 'vetri-mugam', text: 'Interval block is pure thug life sambavam!! Nobody sat down for 5 minutes.', phase: 'interval', momentTag: 'interval_block', spoilerTag: 'spoiler_free', starRating: 5, reactions: { mass: 52, goosebumps: 48, emotional: 3, boring: 1, mokkai: 0 } },
    { movieId: 'vetri-mugam', text: 'இடைவேளை காட்சி சும்மா தெறிக்க விட்டுட்டாங்க! இசை அருமை.', phase: 'interval', momentTag: 'interval_block', spoilerTag: 'spoiler_free', starRating: 5, reactions: { mass: 31, goosebumps: 27, emotional: 2, boring: 0, mokkai: 0 } },
    { movieId: 'vetri-mugam', text: 'SPOILER: In the interval twist, Vikramaditya is actually the undercover commissioner!', phase: 'interval', momentTag: 'interval_block', spoilerTag: 'contains_spoilers', starRating: 5, reactions: { mass: 26, goosebumps: 33, emotional: 4, boring: 0, mokkai: 0 } },
    { movieId: 'vetri-mugam', text: 'Climax-la Pasupathi character dies in the temple courtyard — full tears!', phase: 'climax', momentTag: 'climax', spoilerTag: 'spoiler_free', starRating: 5, reactions: { mass: 21, goosebumps: 25, emotional: 38, boring: 0, mokkai: 0 } },
    { movieId: 'vetri-mugam', text: 'Climax stunt + Parai score = 100/100 blockbuster! Zero spoilers, go watch FDFS!', phase: 'after_show', momentTag: 'climax', spoilerTag: 'spoiler_free', starRating: 5, reactions: { mass: 58, goosebumps: 51, emotional: 14, boring: 1, mokkai: 0 } },
    { movieId: 'nilavum-neruppum', text: 'Dhanushkodi ocean visuals in 4K look international. Tense mood from frame 1.', phase: 'intro', momentTag: 'intro', spoilerTag: 'spoiler_free', starRating: 4, reactions: { mass: 14, goosebumps: 22, emotional: 3, boring: 1, mokkai: 0 } },
    { movieId: 'nilavum-neruppum', text: 'பின்னணி இசை சும்மா மிரட்டல்! த்ரில்லர் ரசிகர்களுக்கு செம்ம விருந்து.', phase: 'interval', momentTag: 'bgm', spoilerTag: 'spoiler_free', starRating: 4.5, reactions: { mass: 18, goosebumps: 24, emotional: 2, boring: 2, mokkai: 0 } },
    { movieId: 'nilavum-neruppum', text: 'Second half drags around the lab interrogation scene. Needed tighter cuts.', phase: 'post_interval', momentTag: 'general', spoilerTag: 'spoiler_free', starRating: 3, reactions: { mass: 4, goosebumps: 3, emotional: 2, boring: 14, mokkai: 7 } },
    { movieId: 'nilavum-neruppum', text: 'SPOILER: The radio voice from 1998 turns out to be Harish Kavin from another timeline!', phase: 'climax', momentTag: 'climax', spoilerTag: 'contains_spoilers', starRating: 4.5, reactions: { mass: 19, goosebumps: 31, emotional: 9, boring: 2, mokkai: 0 } },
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

  // Add special moderation cases (brigading, piracy link, mild banter, abuse)
  const specials = [
    { userId: 'user-bot-1', movieId: 'vetri-mugam', text: 'Complete disaster sleeping movie waste of money!!', mins: 5 },
    { userId: 'user-bot-2', movieId: 'vetri-mugam', text: 'Complete disaster sleeping movie waste of money!!', mins: 4 },
    { userId: 'user-bot-3', movieId: 'vetri-mugam', text: 'Complete disaster sleeping movie waste of money!!', mins: 3 },
    { userId: 'user-bot-4', movieId: 'vetri-mugam', text: 'Complete disaster sleeping movie waste of money!!', mins: 2 },
    { userId: 'user-bot-1', movieId: 'vetri-mugam', text: 'DM for HD print telegram link t.me/fakeleak99', mins: 12 },
    { userId: 'user-bot-2', movieId: 'nilavum-neruppum', text: 'otha baadu fans praising this film', mins: 16 },
    { userId: 'user-bot-3', movieId: 'vetri-mugam', text: 'poda loosu paid PR clown fans overhyping everything', mins: 20 },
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
    movieId: 'vetri-mugam',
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
    id: `iv-vm-${i}`,
    movieId: 'vetri-mugam',
    userId: `seed-voter-${i}`,
    choice: (i < 13 ? 'mass' : i < 17 ? 'good' : 'average') as IntervalPollChoice,
    createdAt: '2026-12-03T07:30:00+05:30',
  })),
  ...Array.from({ length: 14 }, (_, i) => ({
    id: `iv-nn-${i}`,
    movieId: 'nilavum-neruppum',
    userId: `seed-voter-nn-${i}`,
    choice: (i < 4 ? 'mass' : i < 10 ? 'good' : i < 12 ? 'average' : 'boring') as IntervalPollChoice,
    createdAt: '2026-12-03T08:30:00+05:30',
  })),
];

export const SEED_CHECKINS: TheatreCheckin[] = [
  { id: 'chk-1', movieId: 'vetri-mugam', userId: 'user-karthik', theatreName: 'Rohini Silver Screens', city: 'Chennai', showLabel: '4:00 AM FDFS', createdAt: '2026-12-03T03:45:00+05:30' },
  { id: 'chk-2', movieId: 'vetri-mugam', userId: 'user-arjun', theatreName: 'Vetri Cinemas', city: 'Madurai', showLabel: '4:00 AM FDFS', createdAt: '2026-12-03T03:50:00+05:30' },
  { id: 'chk-3', movieId: 'vetri-mugam', userId: 'user-divya', theatreName: 'Broadway Cinemas', city: 'Coimbatore', showLabel: '7:30 AM Morning', createdAt: '2026-12-03T07:15:00+05:30' },
  { id: 'chk-4', movieId: 'nilavum-neruppum', userId: 'user-fan-5', theatreName: 'LA Cinema', city: 'Trichy', showLabel: '9:00 AM Show', createdAt: '2026-12-03T08:45:00+05:30' },
];

export const SEED_INVITES: InviteRecord[] = [
  { id: 'inv-1', inviterUserId: 'user-arjun', clubId: 'club-vaigai-rasigar', code: 'VAIGAI-FDFS', clicks: 94, conversions: 68, createdAt: '2026-11-01T08:00:00Z' },
  { id: 'inv-2', inviterUserId: 'user-karthik', clubId: 'club-chennai-bgm', code: 'CHENNAI-BGM', clicks: 71, conversions: 54, createdAt: '2026-11-05T08:00:00Z' },
];

export const SEED_PREDICTIONS: Prediction[] = (() => {
  const rows: Prediction[] = [
    { id: 'pred-1', movieId: 'kaalai-vaasal', userId: 'user-karthik', predictedVerdict: 'Blockbuster', collectionBand: '150Cr+', resolved: false, createdAt: '2026-12-01T10:00:00Z' },
    { id: 'pred-2', movieId: 'vetri-mugam', userId: 'user-divya', predictedVerdict: 'Blockbuster', collectionBand: '150Cr+', pointsAwarded: 75, resolved: true, createdAt: '2026-11-28T10:00:00Z' },
  ];
  const targets = [
    { id: 'vetri-mugam', dist: ['Blockbuster', 'Blockbuster', 'Blockbuster', 'Hit', 'Blockbuster', 'Hit', 'Average'] as const, band: '150Cr+' as const },
    { id: 'nilavum-neruppum', dist: ['Hit', 'Hit', 'Blockbuster', 'Average', 'Hit', 'Average', 'Hit'] as const, band: '75-150Cr' as const },
    { id: 'idhayam-2099', dist: ['Hit', 'Blockbuster', 'Hit', 'Average', 'Hit', 'Blockbuster'] as const, band: '75-150Cr' as const },
    { id: 'kaalai-vaasal', dist: ['Blockbuster', 'Blockbuster', 'Hit', 'Blockbuster', 'Blockbuster', 'Hit'] as const, band: '150Cr+' as const },
    { id: 'pongal-parambarai', dist: ['Hit', 'Average', 'Hit', 'Blockbuster', 'Hit', 'Average'] as const, band: '75-150Cr' as const },
    { id: 'vaigai-puyal', dist: ['Blockbuster', 'Hit', 'Blockbuster', 'Hit'] as const, band: '150Cr+' as const },
    { id: 'dhanushkodi-signal', dist: ['Hit', 'Average', 'Hit', 'Hit'] as const, band: '25-75Cr' as const },
    { id: 'vikramadithan', dist: ['Blockbuster', 'Blockbuster', 'Hit', 'Blockbuster'] as const, band: '150Cr+' as const },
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
    movieId: 'vetri-mugam',
    userId: 'user-fan-5',
    kind: 'appeal',
    reason: 'Tanglish banter between friends, no personal abuse meant.',
    status: 'pending',
    createdAt: '2026-12-03T11:10:00+05:30',
  },
];
