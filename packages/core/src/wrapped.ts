import type { CineWrappedSummary, DiaryEntry, Movie, User } from './types';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function computeCineWrapped(input: {
  user: User;
  diaryEntries: DiaryEntry[];
  movies: Movie[];
  year?: number;
}): CineWrappedSummary {
  const targetYear = input.year ?? 2026;
  const movieMap = new Map(input.movies.map((m) => [m.id, m]));
  const logs = input.diaryEntries.filter(
    (d) => d.userId === input.user.id && d.watchedDate.startsWith(String(targetYear))
  );

  // Fallback to all user logs if year filter has none (e.g. demo view)
  const effectiveLogs = logs.length > 0 ? logs : input.diaryEntries.filter((d) => d.userId === input.user.id);

  let minutes = 0;
  let ratingSum = 0;
  let ratingCount = 0;
  let rewatchCount = 0;
  let theatreCount = 0;
  let ottCount = 0;
  let homeCount = 0;

  const genreCounts = new Map<string, number>();
  const dirCounts = new Map<string, number>();
  const actorCounts = new Map<string, number>();
  const musicCounts = new Map<string, number>();
  const decades = new Set<string>();
  const monthly = new Array<number>(12).fill(0);

  for (const log of effectiveLogs) {
    const m = movieMap.get(log.movieId);
    if (log.rewatch) rewatchCount += 1;
    if (log.medium === 'theatre') theatreCount += 1;
    else if (log.medium === 'ott') ottCount += 1;
    else homeCount += 1;

    if (typeof log.rating === 'number') {
      ratingSum += log.rating;
      ratingCount += 1;
    }

    const monthIdx = Math.max(0, Math.min(11, Number(log.watchedDate.slice(5, 7)) - 1));
    if (!Number.isNaN(monthIdx)) monthly[monthIdx] += 1;

    if (!m) continue;
    minutes += m.runtimeMinutes;
    decades.add(m.decade);
    for (const g of m.genres) {
      genreCounts.set(g, (genreCounts.get(g) ?? 0) + 1);
    }
    dirCounts.set(m.directorName, (dirCounts.get(m.directorName) ?? 0) + 1);
    actorCounts.set(m.heroName, (actorCounts.get(m.heroName) ?? 0) + 1);
    musicCounts.set(m.musicDirectorName, (musicCounts.get(m.musicDirectorName) ?? 0) + 1);
  }

  const topKey = (map: Map<string, number>, fallback: string) =>
    Array.from(map.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ?? fallback;

  const totalWatched = effectiveLogs.length;
  const topGenre = topKey(genreCounts, 'Action');
  const topDirector = topKey(dirCounts, 'Lokesh Kanagaraj');
  const topActor = topKey(actorCounts, 'Kamal Haasan');
  const topMusicDirector = topKey(musicCounts, 'Anirudh Ravichander');

  const personaTitle =
    theatreCount >= Math.max(2, totalWatched * 0.5)
      ? 'FDFS Theatre Purist'
      : rewatchCount >= 3
        ? 'Nostalgia Rewatch Loyalist'
        : decades.size >= 4
          ? 'Kollywood Time Traveler'
          : `${topGenre} Connoisseur`;

  const tasteFingerprint = [
    { axis: 'Mass Action', score: Math.min(100, (genreCounts.get('Action') ?? 1) * 18 + 20) },
    { axis: 'Thriller', score: Math.min(100, (genreCounts.get('Thriller') ?? 1) * 20 + 18) },
    { axis: 'Drama', score: Math.min(100, (genreCounts.get('Drama') ?? 1) * 18 + 22) },
    { axis: 'Musical BGM', score: Math.min(100, (genreCounts.get('Musical') ?? 1) * 22 + 25) },
    { axis: 'Comedy', score: Math.min(100, (genreCounts.get('Comedy') ?? 1) * 20 + 15) },
  ];

  return {
    year: targetYear,
    totalWatched,
    hoursWatched: Math.round(minutes / 60),
    averageRating: ratingCount > 0 ? Number((ratingSum / ratingCount).toFixed(2)) : 0,
    rewatchCount,
    rewatchRatioPct: totalWatched > 0 ? Math.round((rewatchCount / totalWatched) * 100) : 0,
    theatreCount,
    ottCount,
    homeCount,
    topGenre,
    topDirector,
    topActor,
    topMusicDirector,
    decadesExplored: Array.from(decades).sort(),
    longestStreak: input.user.longestStreak,
    personaTitle,
    monthlyCounts: MONTHS.map((month, i) => ({ month, count: monthly[i] })),
    tasteFingerprint,
  };
}
