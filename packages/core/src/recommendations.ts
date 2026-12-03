import type { DiaryEntry, Movie, TasteMatch, User } from './types';

export interface RecommendedMovie {
  movie: Movie;
  score: number;
  reason: string;
}

/**
 * Tamil + Tanglish + English search helper:
 * Supports matching Latin transliterations (`vikram`, `kaithi`, `vetri`)
 * against English titles, Tamil script titles, Tanglish keywords, cast, and directors.
 */
export function searchMoviesTamilAndTanglish(movies: Movie[], query: string): Movie[] {
  const q = query.trim().toLowerCase();
  if (!q) return movies;

  return movies.filter((m) => {
    if (m.title.toLowerCase().includes(q)) return true;
    if (m.tamilTitle.includes(query.trim())) return true;
    if (m.directorName.toLowerCase().includes(q)) return true;
    if (m.musicDirectorName.toLowerCase().includes(q)) return true;
    if (m.castNames.some((c) => c.toLowerCase().includes(q))) return true;
    if (m.tanglishKeywords.some((k) => k.toLowerCase().includes(q))) return true;
    if (m.genres.some((g) => g.toLowerCase().includes(q))) return true;
    return false;
  });
}

/**
 * Content + collaborative recommendation engine with human-readable explanations.
 */
export function recommendMoviesForUser(input: {
  user: User;
  movies: Movie[];
  diaryEntries: DiaryEntry[];
  limit?: number;
}): RecommendedMovie[] {
  const { user, movies, diaryEntries, limit = 8 } = input;
  const userLogs = diaryEntries.filter((d) => d.userId === user.id);
  const watchedIds = new Set(userLogs.map((l) => l.movieId));

  // Highest-rated anchor films for concrete "Because you rated X 5 stars" reasons
  const lovedLogs = userLogs
    .filter((l) => (l.rating ?? 0) >= 4 || l.liked)
    .sort((a, b) => (b.rating ?? 4) - (a.rating ?? 4));
  const movieById = new Map(movies.map((m) => [m.id, m]));

  // Collaborative affinity from other fans who loved the same anchor films
  const lovedSet = new Set(lovedLogs.map((l) => l.movieId));
  const peerUsers = new Set(
    diaryEntries
      .filter((d) => d.userId !== user.id && lovedSet.has(d.movieId) && (d.rating ?? 0) >= 4)
      .map((d) => d.userId)
  );
  const collabCounts = new Map<string, number>();
  for (const d of diaryEntries) {
    if (peerUsers.has(d.userId) && !watchedIds.has(d.movieId) && (d.rating ?? 0) >= 4) {
      collabCounts.set(d.movieId, (collabCounts.get(d.movieId) ?? 0) + 1);
    }
  }

  const scored: RecommendedMovie[] = [];

  for (const movie of movies) {
    if (watchedIds.has(movie.id)) continue;

    let score = movie.avgRating * 10;
    let bestReason = `Trending with ${movie.avgRating.toFixed(1)}★ community rating`;
    let bestReasonWeight = 0;

    // 1. Check similarity to a specific loved film in user's diary
    for (const log of lovedLogs) {
      const anchor = movieById.get(log.movieId);
      if (!anchor) continue;
      if (anchor.directorId === movie.directorId) {
        const w = 35;
        if (w > bestReasonWeight) {
          bestReasonWeight = w;
          bestReason = `Because you rated ${anchor.title} ${log.rating ?? 4.5}★ (same director: ${movie.directorName})`;
        }
        score += w;
      } else if (anchor.heroId === movie.heroId) {
        const w = 30;
        if (w > bestReasonWeight) {
          bestReasonWeight = w;
          bestReason = `Because you loved ${anchor.title} starring ${movie.heroName}`;
        }
        score += w;
      } else if (anchor.musicDirectorId === movie.musicDirectorId) {
        const w = 22;
        if (w > bestReasonWeight) {
          bestReasonWeight = w;
          bestReason = `Same musical vibe as ${anchor.title} (${movie.musicDirectorName})`;
        }
        score += w;
      } else if (anchor.genres.some((g) => movie.genres.includes(g))) {
        const w = 14;
        if (w > bestReasonWeight) {
          bestReasonWeight = w;
          bestReason = `Because you rated ${anchor.title} ${log.rating ?? 4.5}★ (${movie.genres[0]})`;
        }
        score += w;
      }
    }

    // 2. Onboarding taste profile bonuses
    if (user.tasteProfile.favoriteDirectors.includes(movie.directorName)) {
      score += 18;
      if (bestReasonWeight < 18) {
        bestReasonWeight = 18;
        bestReason = `Matches your favorite director: ${movie.directorName}`;
      }
    }
    if (user.tasteProfile.favoriteActors.includes(movie.heroName)) {
      score += 18;
      if (bestReasonWeight < 18) {
        bestReasonWeight = 18;
        bestReason = `Stars your favorite actor: ${movie.heroName}`;
      }
    }
    if (user.tasteProfile.favoriteGenres.some((g) => movie.genres.includes(g))) {
      score += 10;
    }

    // 3. Collaborative signal
    const collab = collabCounts.get(movie.id) ?? 0;
    if (collab > 0) {
      score += Math.min(25, collab * 6);
      if (bestReasonWeight < 20) {
        bestReason = `Loved by ${collab} fans with similar Tamil cinema taste`;
      }
    }

    scored.push({ movie, score: Math.round(score), reason: bestReason });
  }

  return scored.sort((a, b) => b.score - a.score).slice(0, limit);
}

/**
 * Computes Taste Match % between two fans and highlights agreements/disagreements.
 */
export function computeTasteMatch(
  userAId: string,
  userBId: string,
  diaryEntries: DiaryEntry[],
  movies: Movie[]
): TasteMatch {
  const movieMap = new Map(movies.map((m) => [m.id, m]));
  const ratingsA = new Map<string, number>();
  const ratingsB = new Map<string, number>();

  for (const d of diaryEntries) {
    if (typeof d.rating !== 'number') continue;
    if (d.userId === userAId) ratingsA.set(d.movieId, d.rating);
    if (d.userId === userBId) ratingsB.set(d.movieId, d.rating);
  }

  const bothLoved: Movie[] = [];
  const disagreed: Array<{ movie: Movie; ratingA: number; ratingB: number }> = [];
  let sumSim = 0;
  let sharedCount = 0;

  for (const [mId, rA] of ratingsA.entries()) {
    const rB = ratingsB.get(mId);
    if (typeof rB !== 'number') continue;
    sharedCount += 1;
    const diff = Math.abs(rA - rB);
    sumSim += Math.max(0, 1 - diff / 4);
    const m = movieMap.get(mId);
    if (!m) continue;
    if (rA >= 4 && rB >= 4) bothLoved.push(m);
    if (diff >= 1.5) disagreed.push({ movie: m, ratingA: rA, ratingB: rB });
  }

  const compatibilityPct =
    sharedCount > 0 ? Math.round((sumSim / sharedCount) * 100) : 65;

  return {
    compatibilityPct,
    sharedCount,
    bothLoved: bothLoved.slice(0, 5),
    disagreed: disagreed.slice(0, 4),
  };
}

/**
 * Movie Night Picker: finds consensus films for 2-5 friends that maximize group taste
 * while prioritizing films not yet seen by everyone in the group.
 */
export function pickMoviesForGroup(input: {
  users: User[];
  movies: Movie[];
  diaryEntries: DiaryEntry[];
  limit?: number;
}): Array<{ movie: Movie; groupScore: number; unseenByNames: string[]; reason: string }> {
  const { users, movies, diaryEntries, limit = 5 } = input;
  if (users.length === 0) return [];

  const watchedByUser = new Map<string, Set<string>>();
  for (const u of users) {
    watchedByUser.set(
      u.id,
      new Set(diaryEntries.filter((d) => d.userId === u.id).map((d) => d.movieId))
    );
  }

  const results = movies.map((movie) => {
    const unseenByNames = users
      .filter((u) => !watchedByUser.get(u.id)?.has(movie.id))
      .map((u) => u.displayName);

    let tasteHits = 0;
    for (const u of users) {
      if (u.tasteProfile.favoriteGenres.some((g) => movie.genres.includes(g))) tasteHits += 1;
      if (u.tasteProfile.favoriteActors.includes(movie.heroName)) tasteHits += 2;
      if (u.tasteProfile.favoriteDirectors.includes(movie.directorName)) tasteHits += 2;
    }

    const unseenRatio = unseenByNames.length / users.length;
    const groupScore = Math.round(movie.avgRating * 12 + unseenRatio * 30 + tasteHits * 6);
    const reason =
      unseenByNames.length === users.length
        ? `Fresh for all ${users.length} friends · ${movie.genres.join('/')}`
        : `Unseen by ${unseenByNames.join(', ')} · ${movie.avgRating.toFixed(1)}★ crowd hit`;

    return { movie, groupScore, unseenByNames, reason };
  });

  return results
    .filter((r) => r.unseenByNames.length > 0)
    .sort((a, b) => b.groupScore - a.groupScore)
    .slice(0, limit);
}
