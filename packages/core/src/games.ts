import type {
  CineDleGuessResult,
  ClueMatchStatus,
  ConnectionsGroup,
  ConnectionsPuzzle,
  DailyPuzzle,
  Movie,
  MovieCredit,
} from './types';
import { getIstDateString } from './xp';

/**
 * Deterministically picks the daily puzzle for the given IST date.
 * Same puzzle for all users on that calendar day.
 */
export function getDailyPuzzleForIstDate(
  puzzles: DailyPuzzle[],
  istDate: string = getIstDateString()
): DailyPuzzle {
  if (puzzles.length === 0) {
    throw new Error('Daily puzzle bank cannot be empty');
  }
  const daysSinceEpoch = Math.floor(new Date(`${istDate}T00:00:00Z`).getTime() / 86_400_000);
  const idx = Math.abs(daysSinceEpoch) % puzzles.length;
  return puzzles[idx];
}

/**
 * Evaluates a Cine-dle guess against the target movie across 6 attributes.
 * Includes explicit icons/directions alongside color statuses for accessibility.
 */
export function evaluateCineDleGuess(guess: Movie, target: Movie): CineDleGuessResult {
  const yearDiff = target.year - guess.year;
  const yearStatus: ClueMatchStatus =
    yearDiff === 0 ? 'exact' : Math.abs(yearDiff) <= 4 ? 'close' : 'miss';

  const runtimeDiff = target.runtimeMinutes - guess.runtimeMinutes;
  const runtimeStatus: ClueMatchStatus =
    runtimeDiff === 0 ? 'exact' : Math.abs(runtimeDiff) <= 12 ? 'close' : 'miss';

  const sharedGenres = guess.genres.filter((g) => target.genres.includes(g));
  const genreStatus: ClueMatchStatus =
    guess.genres[0] === target.genres[0]
      ? 'exact'
      : sharedGenres.length > 0
        ? 'close'
        : 'miss';

  return {
    guessMovieId: guess.id,
    guessTitle: guess.title,
    isCorrect: guess.id === target.id,
    year: {
      value: guess.year,
      status: yearStatus,
      direction: yearDiff === 0 ? 'match' : yearDiff > 0 ? 'up' : 'down',
    },
    genre: {
      value: guess.genres[0] ?? 'Drama',
      status: genreStatus,
    },
    hero: {
      value: guess.heroName,
      status: guess.heroId === target.heroId ? 'exact' : 'miss',
    },
    director: {
      value: guess.directorName,
      status: guess.directorId === target.directorId ? 'exact' : 'miss',
    },
    music: {
      value: guess.musicDirectorName,
      status: guess.musicDirectorId === target.musicDirectorId ? 'exact' : 'miss',
    },
    runtime: {
      value: guess.runtimeMinutes,
      status: runtimeStatus,
      direction: runtimeDiff === 0 ? 'match' : runtimeDiff > 0 ? 'up' : 'down',
    },
  };
}

export function buildCineDleShareCard(
  istDate: string,
  guesses: CineDleGuessResult[],
  won: boolean
): string {
  const header = `Cine Hub · Cine-dle (${istDate}) ${won ? guesses.length : 'X'}/6`;
  const grid = guesses
    .map((g) =>
      [g.year.status, g.genre.status, g.hero.status, g.director.status, g.music.status, g.runtime.status]
        .map((s) => (s === 'exact' ? '🟩' : s === 'close' ? '🟨' : '⬛'))
        .join('')
    )
    .join('\n');
  return `${header}\n${grid}\n#CineHub #TamilCinema`;
}

/**
 * Plot-in-3-Lines scoring: fewer clues revealed -> higher score & XP.
 */
export function scorePlotIn3Lines(won: boolean, cluesRevealed: 1 | 2 | 3): { score: number; xp: number } {
  if (!won) return { score: 0, xp: 15 };
  if (cluesRevealed === 1) return { score: 100, xp: 90 };
  if (cluesRevealed === 2) return { score: 75, xp: 65 };
  return { score: 50, xp: 45 };
}

/**
 * Timeline Sort scoring: awards points per movie placed in the correct chronological index
 * plus a bonus for a 100% sorted timeline.
 */
export function scoreTimelineSort(orderedMovieIds: string[], moviesById: Map<string, Movie>): {
  correctPositions: number;
  total: number;
  perfect: boolean;
  xp: number;
} {
  const expected = [...orderedMovieIds]
    .map((id) => moviesById.get(id))
    .filter((m): m is Movie => Boolean(m))
    .sort((a, b) => a.year - b.year || a.title.localeCompare(b.title))
    .map((m) => m.id);

  let correctPositions = 0;
  for (let i = 0; i < expected.length; i++) {
    if (orderedMovieIds[i] === expected[i]) correctPositions += 1;
  }
  const perfect = expected.length > 0 && correctPositions === expected.length;
  const xp = perfect ? 80 : 20 + correctPositions * 10;
  return { correctPositions, total: expected.length, perfect, xp };
}

/**
 * Cast Connect (Six Degrees of Kollywood):
 * BFS shortest path between two people via shared movie credits.
 */
export function findCastConnectionPath(
  startPersonId: string,
  targetPersonId: string,
  credits: MovieCredit[]
): { connected: boolean; movieIds: string[]; personPath: string[]; degrees: number } {
  if (startPersonId === targetPersonId) {
    return { connected: true, movieIds: [], personPath: [startPersonId], degrees: 0 };
  }

  const movieToPeople = new Map<string, string[]>();
  const personToMovies = new Map<string, string[]>();

  for (const c of credits) {
    const pList = movieToPeople.get(c.movieId) ?? [];
    pList.push(c.personId);
    movieToPeople.set(c.movieId, pList);

    const mList = personToMovies.get(c.personId) ?? [];
    mList.push(c.movieId);
    personToMovies.set(c.personId, mList);
  }

  const queue: Array<{ personId: string; personPath: string[]; movieIds: string[] }> = [
    { personId: startPersonId, personPath: [startPersonId], movieIds: [] },
  ];
  const visited = new Set<string>([startPersonId]);

  while (queue.length > 0) {
    const curr = queue.shift()!;
    const movies = personToMovies.get(curr.personId) ?? [];
    for (const mId of movies) {
      const coPeople = movieToPeople.get(mId) ?? [];
      for (const nextPerson of coPeople) {
        if (visited.has(nextPerson)) continue;
        const nextPersonPath = [...curr.personPath, nextPerson];
        const nextMovieIds = [...curr.movieIds, mId];
        if (nextPerson === targetPersonId) {
          return {
            connected: true,
            movieIds: nextMovieIds,
            personPath: nextPersonPath,
            degrees: nextMovieIds.length,
          };
        }
        visited.add(nextPerson);
        queue.push({
          personId: nextPerson,
          personPath: nextPersonPath,
          movieIds: nextMovieIds,
        });
      }
    }
  }

  return { connected: false, movieIds: [], personPath: [], degrees: -1 };
}

/**
 * Server-style answer validation & timing check for anti-cheat in trivia/duels.
 */
export function scoreQuizAnswer(input: {
  selectedIndex: number;
  correctIndex: number;
  elapsedMs: number;
  maxTimeMs?: number;
}): { correct: boolean; points: number; rejectedCheat: boolean } {
  const maxMs = input.maxTimeMs ?? 12_000;
  // Reject impossible sub-120ms inhuman automation or wildly expired submissions
  if (input.elapsedMs < 120 || input.elapsedMs > maxMs + 1500) {
    return { correct: false, points: 0, rejectedCheat: true };
  }
  if (input.selectedIndex !== input.correctIndex) {
    return { correct: false, points: 0, rejectedCheat: false };
  }
  const speedBonus = Math.max(0, Math.round(((maxMs - input.elapsedMs) / maxMs) * 50));
  return { correct: true, points: 100 + speedBonus, rejectedCheat: false };
}

/**
 * Evaluates a 4-item Kollywood Connections selection.
 * Returns exact matched group OR indicates "oneAway" when 3 of 4 items belong to the same group!
 */
export function evaluateConnectionsPick(
  puzzle: ConnectionsPuzzle,
  selectedItems: string[]
): {
  matchedGroup: ConnectionsGroup | null;
  oneAway: boolean;
} {
  if (selectedItems.length !== 4) {
    return { matchedGroup: null, oneAway: false };
  }
  const picked = new Set(selectedItems);
  let oneAway = false;
  for (const grp of puzzle.groups) {
    const overlap = grp.items.filter((item) => picked.has(item)).length;
    if (overlap === 4) {
      return { matchedGroup: grp, oneAway: false };
    }
    if (overlap === 3) {
      oneAway = true;
    }
  }
  return { matchedGroup: null, oneAway };
}

/**
 * Higher or Lower comparison for Tamil movie ratings or runtimes.
 */
export function evaluateHigherOrLower(input: {
  leftMovie: Movie;
  rightMovie: Movie;
  metric: 'rating' | 'runtime';
  guess: 'higher' | 'lower';
}): { correct: boolean; leftValue: number; rightValue: number } {
  const leftValue =
    input.metric === 'rating' ? input.leftMovie.avgRating : input.leftMovie.runtimeMinutes;
  const rightValue =
    input.metric === 'rating' ? input.rightMovie.avgRating : input.rightMovie.runtimeMinutes;

  const correct =
    rightValue === leftValue ||
    (input.guess === 'higher' ? rightValue >= leftValue : rightValue <= leftValue);

  return { correct, leftValue, rightValue };
}
