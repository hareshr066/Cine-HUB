import type { ConnectionsPuzzle, DailyPuzzle, FanClub, Quest, QuizQuestion } from '@cine-hub/core';
import { SEED_MOVIES } from './moviesAndPeople';

const EMOJI_MAP: Record<string, string> = {
  Action: '🔥🥊💥',
  Drama: '🎭💔🌅',
  Thriller: '🌙🕵️⚡',
  Musical: '🎵🎹🎧',
  Comedy: '😂🎉🥘',
  Family: '🏡🪔🥁',
  Romance: '🌧️💌❤️',
  Crime: '🚔🕶️💼',
  Historical: '👑⚔️🌊',
  Sports: '🏏🏆🔥',
};

export const SEED_DAILY_PUZZLES: DailyPuzzle[] = SEED_MOVIES.slice(0, 32).map((m, idx) => {
  const firstGenre = m.genres[0] ?? 'Drama';
  const emoji = EMOJI_MAP[firstGenre] ?? '🎬✨🔥';
  return {
    id: `puzzle-day-${idx + 1}`,
    dayIndex: idx,
    targetMovieId: m.id,
    emojiClue: `${emoji} (${m.year})`,
    tanglishHint: `${m.directorName} direction · ${m.heroName} (${m.decade})`,
    tamilHint: `${m.tamilTitle.slice(0, 3)}... · ${m.genres.join(' / ')}`,
    plotLines: [
      `Released in ${m.year} (${m.decade}), blending ${m.genres.join(' & ')}.`,
      `Starring ${m.heroName} with music by ${m.musicDirectorName}.`,
      m.synopsis,
    ],
    dialogueHintPrompt: `Which ${m.year} Tamil film directed by ${m.directorName} features ${m.musicDirectorName}'s score?`,
    dialogueOptions: [
      m.title,
      SEED_MOVIES[(idx + 4) % SEED_MOVIES.length].title,
      SEED_MOVIES[(idx + 9) % SEED_MOVIES.length].title,
      SEED_MOVIES[(idx + 15) % SEED_MOVIES.length].title,
    ],
    dialogueAnswerIndex: 0,
  };
});

export const SEED_CONNECTIONS_PUZZLES: ConnectionsPuzzle[] = [
  {
    id: 'conn-1',
    title: 'Kollywood Connections #1 — Directors & Universes',
    groups: [
      { id: 'g1', title: 'Lokesh Kanagaraj Films', difficulty: 'yellow', items: ['Kaithi', 'Master', 'Vikram', 'Leo'] },
      { id: 'g2', title: 'Mani Ratnam Classics', difficulty: 'green', items: ['Nayakan', 'Thalapathi', 'Bombay', 'Alai Payuthey'] },
      { id: 'g3', title: '2024 Word-of-Mouth Hits', difficulty: 'blue', items: ['Maharaja', 'Amaran', 'Meiyazhagan', 'Lubber Pandhu'] },
      { id: 'g4', title: 'Music by Yuvan Shankar Raja', difficulty: 'purple', items: ['Pudhupettai', 'Mankatha', 'Super Deluxe', 'Aaranya Kaandam'] },
    ],
  },
  {
    id: 'conn-2',
    title: 'Kollywood Connections #2 — Stars & Composers',
    groups: [
      { id: 'g1', title: 'Anirudh + Rajini/Vijay 2023–26', difficulty: 'yellow', items: ['Jailer', 'Coolie', 'Jana Nayagan', 'Madharaasi'] },
      { id: 'g2', title: 'Vetrimaaran Chronicles', difficulty: 'green', items: ['Vada Chennai', 'Asuran', 'Viduthalai Part 1', 'Viduthalai Part 2'] },
      { id: 'g3', title: 'Scored by G. V. Prakash', difficulty: 'blue', items: ['Soorarai Pottru', 'Amaran', 'Good Bad Ugly', 'Idli Kadai'] },
      { id: 'g4', title: 'Feel-Good Gems (Sean Roldan / Govind)', difficulty: 'purple', items: ['96', 'Meiyazhagan', 'Lubber Pandhu', 'Tourist Family'] },
    ],
  },
];

function buildFourUniqueOptions(
  answer: string,
  candidates: string[]
): { options: [string, string, string, string]; correctIndex: number } {
  const unique = new Set<string>([answer]);
  for (const c of candidates) {
    if (unique.size >= 4) break;
    if (c !== answer) unique.add(c);
  }
  let pad = 1;
  while (unique.size < 4) unique.add(`${answer} (${pad++})`);
  const arr = Array.from(unique).slice(0, 4);
  const shift = answer.length % 4;
  const rotated = [...arr.slice(shift), ...arr.slice(0, shift)] as [string, string, string, string];
  return { options: rotated, correctIndex: rotated.indexOf(answer) };
}

function buildQuizBank(): QuizQuestion[] {
  const questions: QuizQuestion[] = [];
  const categories: QuizQuestion['category'][] = ['director', 'music', 'actor', 'era', 'trivia'];
  const diffs: QuizQuestion['difficulty'][] = ['easy', 'medium', 'hard'];

  for (let i = 0; i < 320; i++) {
    const m = SEED_MOVIES[i % SEED_MOVIES.length];
    const d1 = SEED_MOVIES[(i + 5) % SEED_MOVIES.length];
    const d2 = SEED_MOVIES[(i + 11) % SEED_MOVIES.length];
    const d3 = SEED_MOVIES[(i + 17) % SEED_MOVIES.length];
    const cat = categories[i % categories.length];
    const diff = diffs[i % diffs.length];

    if (cat === 'director') {
      const opts = buildFourUniqueOptions(m.directorName, [d1.directorName, d2.directorName, d3.directorName, 'Mani Ratnam', 'Lokesh Kanagaraj', 'Vetrimaaran', 'C. Prem Kumar']);
      questions.push({
        id: `quiz-${i + 1}`,
        prompt: `Who directed the ${m.year} Tamil film "${m.title}" (${m.tamilTitle})?`,
        tamilPrompt: `${m.year}ல் வெளியான "${m.tamilTitle}" படத்தை இயக்கியவர் யார்?`,
        options: opts.options,
        correctIndex: opts.correctIndex,
        category: 'director',
        difficulty: diff,
        eraTag: m.decade,
        explanation: `${m.title} (${m.year}) was directed by ${m.directorName}.`,
      });
    } else if (cat === 'music') {
      const opts = buildFourUniqueOptions(m.musicDirectorName, [d1.musicDirectorName, d2.musicDirectorName, d3.musicDirectorName, 'Anirudh Ravichander', 'A. R. Rahman', 'Ilaiyaraaja', 'Santhosh Narayanan']);
      questions.push({
        id: `quiz-${i + 1}`,
        prompt: `Which composer scored "${m.title}" (${m.year})?`,
        tamilPrompt: `"${m.tamilTitle}" படத்திற்கு இசையமைத்தவர் யார்?`,
        options: opts.options,
        correctIndex: opts.correctIndex,
        category: 'music',
        difficulty: diff,
        eraTag: m.decade,
        explanation: `${m.musicDirectorName} composed the music & BGM for ${m.title}.`,
      });
    } else if (cat === 'actor') {
      const opts = buildFourUniqueOptions(m.heroName, [d1.heroName, d2.heroName, d3.heroName, 'Kamal Haasan', 'Rajinikanth', 'Vijay', 'Suriya']);
      questions.push({
        id: `quiz-${i + 1}`,
        prompt: `Who headlined "${m.title}" (${m.year})?`,
        tamilPrompt: `"${m.tamilTitle}" படத்தில் முதன்மை கதாபாத்திரத்தில் நடித்தவர் யார்?`,
        options: opts.options,
        correctIndex: opts.correctIndex,
        category: 'actor',
        difficulty: diff,
        eraTag: m.decade,
        explanation: `${m.heroName} starred in ${m.title}.`,
      });
    } else if (cat === 'era') {
      const opts = buildFourUniqueOptions(String(m.year), [String(m.year - 2), String(m.year + 2), String(m.year - 4), String(m.year + 1)]);
      questions.push({
        id: `quiz-${i + 1}`,
        prompt: `In which year was "${m.title}" released in theatres?`,
        tamilPrompt: `"${m.tamilTitle}" எந்த ஆண்டு வெளியானது?`,
        options: opts.options,
        correctIndex: opts.correctIndex,
        category: 'era',
        difficulty: diff,
        eraTag: m.decade,
        explanation: `${m.title} released in ${m.year} (${m.decade}).`,
      });
    } else {
      const opts = buildFourUniqueOptions(m.genres.join(' / '), ['Action / Drama', 'Thriller / Crime', 'Comedy / Family', 'Romance / Musical', 'Historical / Drama']);
      questions.push({
        id: `quiz-${i + 1}`,
        prompt: `Catalog Trivia: Which genre best describes "${m.title}" (${m.tamilTitle})?`,
        tamilPrompt: `"${m.tamilTitle}" எந்த வகை திரைப்படம்?`,
        options: opts.options,
        correctIndex: opts.correctIndex,
        category: 'trivia',
        difficulty: diff,
        eraTag: m.decade,
        explanation: `${m.title} (${m.runtimeMinutes} mins) is classified under ${m.genres.join(' / ')}.`,
      });
    }
  }

  return questions;
}

export const SEED_QUIZ_QUESTIONS: QuizQuestion[] = buildQuizBank();

export const SEED_QUESTS: Quest[] = [
  { id: 'q-daily-1', title: 'Log a Tamil Film Today', tamilTitle: 'இன்று ஒரு படம் பதிவு செய்', description: 'Add any Tamil film to your diary.', cadence: 'daily', targetCount: 1, xpReward: 50, actionType: 'log_movie' },
  { id: 'q-daily-2', title: 'Play Daily Cine-dle or Connections', tamilTitle: 'தினசரி சினி-டில் விளையாடு', description: 'Complete today’s puzzle.', cadence: 'daily', targetCount: 1, xpReward: 60, actionType: 'play_game' },
  { id: 'q-daily-3', title: 'Write a Short Review', tamilTitle: 'சிறு விமர்சனம் எழுது', description: 'Share a spoiler-safe note on any watch.', cadence: 'daily', targetCount: 1, xpReward: 45, actionType: 'write_review' },
  { id: 'q-daily-4', title: 'Engage with Friends', tamilTitle: 'நண்பர் பதிவில் கருத்து இடு', description: 'Comment on 2 fan reviews.', cadence: 'daily', targetCount: 2, xpReward: 40, actionType: 'comment_review' },
  { id: 'q-daily-5', title: 'FDFS Theatre Pulse', tamilTitle: 'FDFS நேரலை பதிவு', description: 'Drop a reaction on Jana Nayagan or Parasakthi.', cadence: 'daily', targetCount: 1, xpReward: 55, actionType: 'fdfs_post' },
  { id: 'q-daily-6', title: 'Invite a Cinema Buddy', tamilTitle: 'நண்பரை அழைக்கவும்', description: 'Share your invite link with a friend.', cadence: 'daily', targetCount: 1, xpReward: 70, actionType: 'invite_friend' },
  { id: 'q-weekly-1', title: 'Log 4 Films This Week', tamilTitle: 'வாரத்தில் 4 படங்கள்', description: 'Keep your diary active across 4 watches.', cadence: 'weekly', targetCount: 4, xpReward: 150, actionType: 'log_movie' },
  { id: 'q-weekly-2', title: 'Arcade Hat-Trick', tamilTitle: '3 விளையாட்டு வெற்றி', description: 'Play 3 games in Kollywood Arcade.', cadence: 'weekly', targetCount: 3, xpReward: 140, actionType: 'play_game' },
  { id: 'q-weekly-3', title: 'Review 3 Classics', tamilTitle: '3 விமர்சனங்கள்', description: 'Write reviews for 3 Tamil movies.', cadence: 'weekly', targetCount: 3, xpReward: 130, actionType: 'write_review' },
  { id: 'q-weekly-4', title: 'Community Encourager', tamilTitle: 'ரசிகர் உரையாடல்', description: 'Comment on 5 friends’ reviews.', cadence: 'weekly', targetCount: 5, xpReward: 120, actionType: 'comment_review' },
  { id: 'q-weekly-5', title: 'Pongal Squad Builder', tamilTitle: 'பொங்கல் அணி', description: 'Bring 3 friends into Cine Hub.', cadence: 'weekly', targetCount: 3, xpReward: 180, actionType: 'invite_friend' },
  { id: 'q-weekly-6', title: 'FDFS Reporter', tamilTitle: 'முதல் நாள் செய்தியாளர்', description: 'Post 3 phase-tagged FDFS reactions.', cadence: 'weekly', targetCount: 3, xpReward: 140, actionType: 'fdfs_post' },
  { id: 'q-season-1', title: 'Pongal Marathon', tamilTitle: 'பொங்கல் மராத்தான்', description: 'Log 5 festival or family films.', cadence: 'seasonal', targetCount: 5, xpReward: 250, actionType: 'log_movie' },
  { id: 'q-season-2', title: 'Diwali BGM Trivia Run', tamilTitle: 'தீபாவளி இசை சவால்', description: 'Finish 5 music or puzzle sessions.', cadence: 'seasonal', targetCount: 5, xpReward: 220, actionType: 'play_game' },
  { id: 'q-season-3', title: '90s Mani Ratnam Classics', tamilTitle: '90ஸ் மணிரத்னம் சிறப்பு', description: 'Review 2 films from the 1990s.', cadence: 'seasonal', targetCount: 2, xpReward: 200, actionType: 'write_review' },
  { id: 'q-season-4', title: 'Peace Club Ambassador', tamilTitle: 'அமைதி மன்ற தூதர்', description: 'Post 4 constructive FDFS reactions.', cadence: 'seasonal', targetCount: 4, xpReward: 210, actionType: 'fdfs_post' },
  { id: 'q-season-5', title: 'Festival Watch Party', tamilTitle: 'திருவிழா குழு', description: 'Comment on 6 friend logs.', cadence: 'seasonal', targetCount: 6, xpReward: 190, actionType: 'comment_review' },
  { id: 'q-season-6', title: 'Bring 3 Friends (Pongal)', tamilTitle: 'பொங்கல் அழைப்பு', description: 'Invite 3 friends for the Pongal badge.', cadence: 'seasonal', targetCount: 3, xpReward: 260, actionType: 'invite_friend' },
  { id: 'q-season-7', title: '90s Throwback Log', tamilTitle: '90ஸ் நினைவுகள்', description: 'Log Baashha, Thalapathi, or Padayappa.', cadence: 'seasonal', targetCount: 1, xpReward: 110, actionType: 'log_movie' },
  { id: 'q-season-8', title: 'Daily Streak Keeper', tamilTitle: 'தொடர் ரசிகர்', description: 'Play 2 arcade puzzles this week.', cadence: 'seasonal', targetCount: 2, xpReward: 120, actionType: 'play_game' },
];

export const SEED_FAN_CLUBS: FanClub[] = [
  {
    id: 'club-vaigai-rasigar',
    name: 'Madurai FDFS Makkal',
    tamilName: 'மதுரை FDFS மக்கள்',
    tagline: 'Pure 4AM theatre celebration, zero abuse, spoiler-shielded always.',
    city: 'Madurai',
    peaceMode: true,
    memberCount: 142,
    inviteCount: 68,
    accentColor: '#F5B942',
    createdBy: 'user-arjun',
  },
  {
    id: 'club-chennai-bgm',
    name: 'Chennai BGM & LCU Squad',
    tamilName: 'சென்னை BGM & LCU படை',
    tagline: 'Ilaiyaraaja, ARR, Anirudh & SaNa breakdowns + Pongal meetups.',
    city: 'Chennai',
    peaceMode: true,
    memberCount: 98,
    inviteCount: 54,
    accentColor: '#38BDF8',
    createdBy: 'user-karthik',
  },
  {
    id: 'club-kovai-cinephiles',
    name: 'Kovai Cinema Peace Club',
    tamilName: 'கோவை சினிமா நண்பர்கள்',
    tagline: 'Respectful Tanglish banter & spoiler-free reviews.',
    city: 'Coimbatore',
    peaceMode: true,
    memberCount: 77,
    inviteCount: 39,
    accentColor: '#A78BFA',
    createdBy: 'user-divya',
  },
];
