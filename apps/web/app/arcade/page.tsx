'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Award,
  CheckCircle2,
  Copy,
  Flame,
  Gamepad2,
  Grid2x2,
  RotateCcw,
  Shuffle,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import {
  buildCineDleShareCard,
  evaluateCineDleGuess,
  evaluateConnectionsPick,
  evaluateHigherOrLower,
  getDailyPuzzleForIstDate,
  getIstDateString,
  scoreQuizAnswer,
  type CineDleGuessResult,
  type ConnectionsGroup,
  type ConnectionsPuzzle,
  type DailyPuzzle,
  type Movie,
  type Quest,
  type QuizQuestion,
  type User,
  type UserQuestProgress,
} from '@cine-hub/core';
import { SEED_CONNECTIONS_PUZZLES } from '@cine-hub/api';
import { useCineHub } from '@/components/providers/CineHubProvider';

type ArcadeTab = 'connections' | 'higher_lower' | 'cinedle' | 'quiz' | 'quests';

const GROUP_COLOR_CLASSES: Record<ConnectionsGroup['difficulty'], string> = {
  green: 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200',
  yellow: 'bg-amber-500/20 border-amber-400/60 text-amber-200',
  blue: 'bg-sky-500/20 border-sky-400/60 text-sky-200',
  purple: 'bg-purple-500/20 border-purple-400/60 text-purple-200',
};

function getShuffledTiles(puzzle: ConnectionsPuzzle): string[] {
  const all = puzzle.groups.flatMap((g) => g.items);
  // Deterministic friendly scramble using item lengths + char codes so render stays pure
  return [...all].sort((a, b) => (a.charCodeAt(0) * 7 + a.length * 13) % 29 - (b.charCodeAt(0) * 7 + b.length * 13) % 29);
}

export default function ArcadePage() {
  const { repo, user, setAuthModalOpen, refreshSession } = useCineHub();
  const [activeGame, setActiveGame] = useState<ArcadeTab>('connections');
  const [movies, setMovies] = useState<Movie[]>([]);
  const [puzzles, setPuzzles] = useState<DailyPuzzle[]>([]);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [quests, setQuests] = useState<Quest[]>([]);
  const [progress, setProgress] = useState<UserQuestProgress[]>([]);
  const [leaderboard, setLeaderboard] = useState<User[]>([]);

  // Kollywood Connections state
  const [connIdx, setConnIdx] = useState(0);
  const currentConnPuzzle = SEED_CONNECTIONS_PUZZLES[connIdx] ?? SEED_CONNECTIONS_PUZZLES[0];
  const [remainingTiles, setRemainingTiles] = useState<string[]>(() =>
    getShuffledTiles(SEED_CONNECTIONS_PUZZLES[0])
  );
  const [selectedTiles, setSelectedTiles] = useState<string[]>([]);
  const [solvedGroups, setSolvedGroups] = useState<ConnectionsGroup[]>([]);
  const [connMistakes, setConnMistakes] = useState(0);
  const [connMsg, setConnMsg] = useState<string | null>(null);

  // Higher or Lower state
  const [hlMetric, setHlMetric] = useState<'rating' | 'runtime'>('rating');
  const [hlPairIdx, setHlPairIdx] = useState(0);
  const [hlStreak, setHlStreak] = useState(0);
  const [hlBest, setHlBest] = useState(0);
  const [hlLastResult, setHlLastResult] = useState<{
    correct: boolean;
    rightValue: number;
    leftTitle: string;
    rightTitle: string;
  } | null>(null);

  // Cine-dle state
  const [guesses, setGuesses] = useState<CineDleGuessResult[]>([]);
  const [wonCineDle, setWonCineDle] = useState(false);
  const [guessFilter, setGuessFilter] = useState('');
  const [cineDleMsg, setCineDleMsg] = useState<string | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  // Speed Quiz state
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const quizStartRef = useRef<number>(0);
  const [quizFinishedMsg, setQuizFinishedMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [m, pz, qs, qList, lb, qp] = await Promise.all([
      repo.listMovies(),
      repo.listDailyPuzzles(),
      repo.listQuizQuestions(),
      repo.listQuests(),
      repo.listGameLeaderboard(),
      user ? repo.listUserQuestProgress(user.id) : Promise.resolve([]),
    ]);
    setMovies(m);
    setPuzzles(pz);
    setQuestions(qs);
    setQuests(qList.filter((q) => q.cadence === 'daily').slice(0, 4));
    setLeaderboard(lb.slice(0, 5));
    setProgress(qp);
  }, [repo, user]);

  useEffect(() => {
    let active = true;
    async function init() {
      const [m, pz, qs, qList, lb, qp] = await Promise.all([
        repo.listMovies(),
        repo.listDailyPuzzles(),
        repo.listQuizQuestions(),
        repo.listQuests(),
        repo.listGameLeaderboard(),
        user ? repo.listUserQuestProgress(user.id) : Promise.resolve([]),
      ]);
      if (!active) return;
      setMovies(m);
      setPuzzles(pz);
      setQuestions(qs);
      setQuests(qList.filter((q) => q.cadence === 'daily').slice(0, 4));
      setLeaderboard(lb.slice(0, 5));
      setProgress(qp);
      quizStartRef.current = new Date().getTime();
    }
    void init();
    return () => {
      active = false;
    };
  }, [repo, user]);

  const istToday = getIstDateString();
  const todayPuzzle = useMemo(
    () => (puzzles.length > 0 ? getDailyPuzzleForIstDate(puzzles, istToday) : null),
    [puzzles, istToday]
  );

  const targetMovie = useMemo(
    () => movies.find((m) => m.id === todayPuzzle?.targetMovieId),
    [movies, todayPuzzle]
  );

  const movieSuggestions = useMemo(() => {
    const q = guessFilter.trim().toLowerCase();
    return movies
      .filter((m) => !q || m.title.toLowerCase().includes(q) || m.tamilTitle.includes(q))
      .slice(0, 6);
  }, [movies, guessFilter]);

  // Connections helpers
  const switchConnectionsPuzzle = (index: number) => {
    const next = SEED_CONNECTIONS_PUZZLES[index];
    if (!next) return;
    setConnIdx(index);
    setRemainingTiles(getShuffledTiles(next));
    setSelectedTiles([]);
    setSolvedGroups([]);
    setConnMistakes(0);
    setConnMsg(null);
  };

  const toggleTile = (tile: string) => {
    setSelectedTiles((prev) => {
      if (prev.includes(tile)) return prev.filter((x) => x !== tile);
      if (prev.length >= 4) return prev;
      return [...prev, tile];
    });
  };

  const shuffleRemaining = () => {
    setRemainingTiles((prev) => [...prev].sort(() => Math.random() - 0.5));
  };

  const submitConnections = async () => {
    if (selectedTiles.length !== 4) return;
    const res = evaluateConnectionsPick(currentConnPuzzle, selectedTiles);
    if (res.matchedGroup) {
      const nextSolved = [...solvedGroups, res.matchedGroup];
      setSolvedGroups(nextSolved);
      setRemainingTiles((prev) => prev.filter((t) => !selectedTiles.includes(t)));
      setSelectedTiles([]);
      setConnMsg(`Solved: ${res.matchedGroup.title}!`);

      if (nextSolved.length === 4) {
        if (user) {
          await repo.recordGameResult({
            game: 'connections',
            istDate: istToday,
            won: true,
            score: Math.max(40, 100 - connMistakes * 15),
            xpEarned: 90,
            attempts: 4 + connMistakes,
            shareSummary: `Cine Hub Connections (${currentConnPuzzle.title}) · ${connMistakes} mistakes`,
          });
          await refreshSession();
          await load();
        }
        setConnMsg('Semma clean sweep! You solved all 4 Kollywood groups (+90 XP)!');
      }
    } else {
      const nextMistakes = connMistakes + 1;
      setConnMistakes(nextMistakes);
      if (nextMistakes >= 4) {
        setSolvedGroups(currentConnPuzzle.groups);
        setRemainingTiles([]);
        setSelectedTiles([]);
        setConnMsg('Out of lives! Full board revealed below — try Puzzle 2!');
      } else {
        setConnMsg(res.oneAway ? 'So close — ONE AWAY from a group!' : 'Not a match. Try shuffling!');
      }
    }
  };

  // Higher or Lower pair
  const leftHlMovie = movies.length > 0 ? movies[hlPairIdx % movies.length] : null;
  const rightHlMovie = movies.length > 1 ? movies[(hlPairIdx + 5) % movies.length] : null;

  const submitHigherOrLower = async (guess: 'higher' | 'lower') => {
    if (!leftHlMovie || !rightHlMovie) return;
    const res = evaluateHigherOrLower({
      leftMovie: leftHlMovie,
      rightMovie: rightHlMovie,
      metric: hlMetric,
      guess,
    });
    setHlLastResult({
      correct: res.correct,
      rightValue: res.rightValue,
      leftTitle: leftHlMovie.title,
      rightTitle: rightHlMovie.title,
    });

    if (res.correct) {
      const nextStreak = hlStreak + 1;
      setHlStreak(nextStreak);
      setHlBest((b) => Math.max(b, nextStreak));
      setHlPairIdx((i) => (i + 3) % movies.length);
    } else {
      if (hlStreak > 0 && user) {
        await repo.recordGameResult({
          game: 'higher_lower',
          istDate: istToday,
          won: hlStreak >= 3,
          score: hlStreak * 20,
          xpEarned: Math.min(80, hlStreak * 15),
          attempts: hlStreak + 1,
          shareSummary: `Cine Hub Higher/Lower streak: ${hlStreak}`,
        });
        await refreshSession();
        await load();
      }
      setHlStreak(0);
      setHlPairIdx((i) => (i + 7) % movies.length);
    }
  };

  const handleGuessMovie = async (guessMovie: Movie) => {
    if (!targetMovie || wonCineDle || guesses.length >= 6) return;
    if (guesses.some((g) => g.guessMovieId === guessMovie.id)) return;
    if (!user) {
      setAuthModalOpen(true);
      return;
    }

    const res = evaluateCineDleGuess(guessMovie, targetMovie);
    const nextGuesses = [...guesses, res];
    setGuesses(nextGuesses);
    setGuessFilter('');

    if (res.isCorrect) {
      setWonCineDle(true);
      const out = await repo.recordGameResult({
        game: 'cine_dle',
        istDate: istToday,
        won: true,
        score: Math.max(40, 120 - (nextGuesses.length - 1) * 15),
        xpEarned: 80,
        attempts: nextGuesses.length,
        shareSummary: buildCineDleShareCard(istToday, nextGuesses, true),
      });
      await refreshSession();
      await load();
      setCineDleMsg(`Mass! Solved in ${nextGuesses.length}/6 (+80 XP, Streak: ${out.user.streakDays}d)`);
    } else if (nextGuesses.length >= 6) {
      setCineDleMsg(`Today's answer was ${targetMovie.title}. Try again tomorrow!`);
    }
  };

  const handleQuizChoice = async (optionIdx: number) => {
    const q = questions[quizIdx];
    if (!q) return;
    if (!user) {
      setAuthModalOpen(true);
      return;
    }

    const elapsedMs = Math.max(800, new Date().getTime() - quizStartRef.current);
    const quizRes = scoreQuizAnswer({
      selectedIndex: optionIdx,
      correctIndex: q.correctIndex,
      elapsedMs,
    });
    const nextScore = quizScore + quizRes.points;
    setQuizScore(nextScore);

    if (quizIdx + 1 >= 5) {
      await repo.recordGameResult({
        game: 'duel',
        istDate: istToday,
        won: nextScore > 0,
        score: nextScore,
        xpEarned: 50,
        attempts: 5,
        shareSummary: `Kollywood Speed Quiz: ${nextScore} pts`,
      });
      await refreshSession();
      await load();
      setQuizFinishedMsg(`Quiz Complete! Total Score: ${nextScore} pts (+50 XP)`);
    } else {
      setQuizIdx((i) => i + 1);
      quizStartRef.current = new Date().getTime();
    }
  };

  const handleClaimQuest = async (questId: string) => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    await repo.claimQuestReward(questId);
    await refreshSession();
    await load();
  };

  const copyShare = () => {
    if (!todayPuzzle) return;
    const text = buildCineDleShareCard(istToday, guesses, wonCineDle);
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(text);
    }
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 1800);
  };

  const activeQuestion = questions[quizIdx];

  return (
    <div className="space-y-6">
      <section className="ch-card rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--ch-green)] inline-flex items-center gap-1.5">
            <Gamepad2 className="h-4 w-4" /> Kollywood Arcade
          </p>
          <h1 className="ch-display text-2xl sm:text-3xl font-extrabold">
            Daily Tamil Cinema Games &amp; Challenges
          </h1>
          <p className="text-xs text-[var(--ch-text-muted)]">
            Play Connections, Higher/Lower, Cine-dle, and Trivia using real 1987–2026 Tamil film data.
          </p>
        </div>
        {user && (
          <div className="ch-elevated rounded-xl px-4 py-2.5 text-xs shrink-0 space-y-0.5">
            <p className="font-extrabold text-[var(--ch-gold)]">
              Lv.{user.level} {user.levelTitle}
            </p>
            <p className="text-[var(--ch-text-muted)]">
              🔥 {user.streakDays}d Streak · <strong className="text-[var(--ch-green)]">{user.xp} XP</strong>
            </p>
          </div>
        )}
      </section>

      {/* Game Switcher Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[var(--ch-border)] pb-3">
        {(
          [
            { id: 'connections', label: 'Connections (NEW)', icon: Grid2x2 },
            { id: 'higher_lower', label: 'Higher or Lower (NEW)', icon: ArrowUp },
            { id: 'cinedle', label: 'Daily Cine-dle', icon: Sparkles },
            { id: 'quiz', label: 'Speed Quiz', icon: Zap },
            { id: 'quests', label: 'Quests & Ranks', icon: Trophy },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveGame(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition ${
                activeGame === tab.id
                  ? 'bg-[var(--ch-green)] text-black'
                  : 'ch-elevated text-[var(--ch-text-muted)] hover:text-[var(--ch-text)]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* GAME 1: KOLLYWOOD CONNECTIONS */}
      {activeGame === 'connections' && (
        <section className="ch-card rounded-2xl p-5 sm:p-6 space-y-5 max-w-3xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold flex items-center gap-2">
                <Grid2x2 className="h-5 w-5 text-[var(--ch-green)]" />
                {currentConnPuzzle.title}
              </h2>
              <p className="text-xs text-[var(--ch-text-muted)]">
                Find 4 hidden groups of 4 Tamil cinema items. Mistakes remaining: {4 - connMistakes}
              </p>
            </div>
            <div className="flex gap-1.5">
              {SEED_CONNECTIONS_PUZZLES.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => switchConnectionsPuzzle(idx)}
                  className={`px-3 py-1 rounded-md text-xs font-bold ${
                    connIdx === idx ? 'bg-[var(--ch-gold)] text-black' : 'ch-elevated text-[var(--ch-text-muted)]'
                  }`}
                >
                  Puzzle {idx + 1}
                </button>
              ))}
            </div>
          </div>

          {/* Solved Group Banners */}
          {solvedGroups.map((g) => (
            <div
              key={g.id}
              className={`rounded-xl border p-3.5 text-center space-y-1 ${GROUP_COLOR_CLASSES[g.difficulty]}`}
            >
              <p className="text-xs font-extrabold uppercase tracking-wider">{g.title}</p>
              <p className="text-xs font-semibold">{g.items.join(' · ')}</p>
            </div>
          ))}

          {/* 4x4 Interactive Grid */}
          {remainingTiles.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {remainingTiles.map((tile) => {
                const selected = selectedTiles.includes(tile);
                return (
                  <button
                    key={tile}
                    type="button"
                    onClick={() => toggleTile(tile)}
                    className={`h-16 rounded-xl px-2 text-xs sm:text-sm font-bold border transition ${
                      selected
                        ? 'bg-[var(--ch-green)] text-black border-emerald-300 scale-[0.98]'
                        : 'ch-elevated hover:bg-white/10 border-[var(--ch-border)]'
                    }`}
                  >
                    {tile}
                  </button>
                );
              })}
            </div>
          )}

          {connMsg && (
            <p className="rounded-xl bg-white/5 border border-[var(--ch-border)] px-3.5 py-2.5 text-xs font-semibold text-[var(--ch-gold)]">
              {connMsg}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-[var(--ch-text-muted)] mr-1">Lives:</span>
              {Array.from({ length: 4 }).map((_, i) => (
                <span
                  key={i}
                  className={`h-3 w-3 rounded-full ${
                    i < 4 - connMistakes ? 'bg-[var(--ch-green)]' : 'bg-white/15'
                  }`}
                />
              ))}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={shuffleRemaining}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg ch-elevated text-xs font-semibold"
              >
                <Shuffle className="h-3.5 w-3.5" /> Shuffle
              </button>
              <button
                type="button"
                onClick={() => setSelectedTiles([])}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg ch-elevated text-xs font-semibold"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Clear
              </button>
              <button
                type="button"
                disabled={selectedTiles.length !== 4}
                onClick={() => void submitConnections()}
                className="px-4 py-2 rounded-lg bg-[var(--ch-green)] text-black text-xs font-extrabold uppercase disabled:opacity-40"
              >
                Submit ({selectedTiles.length}/4)
              </button>
            </div>
          </div>
        </section>
      )}

      {/* GAME 2: HIGHER OR LOWER */}
      {activeGame === 'higher_lower' && leftHlMovie && rightHlMovie && (
        <section className="ch-card rounded-2xl p-5 sm:p-6 space-y-5 max-w-3xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold flex items-center gap-2">
                <Flame className="h-5 w-5 text-[var(--ch-orange)]" />
                Higher or Lower: Tamil Cinema Edition
              </h2>
              <p className="text-xs text-[var(--ch-text-muted)]">
                Compare verified fan ratings or film runtimes across 43 Kollywood releases.
              </p>
            </div>

            <div className="flex items-center gap-2">
              {(['rating', 'runtime'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setHlMetric(m);
                    setHlStreak(0);
                    setHlLastResult(null);
                  }}
                  className={`px-3 py-1 rounded-md text-xs font-bold uppercase ${
                    hlMetric === m ? 'bg-[var(--ch-orange)] text-black' : 'ch-elevated text-[var(--ch-text-muted)]'
                  }`}
                >
                  {m === 'rating' ? '★ Rating' : '⏱ Runtime'}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between text-xs ch-elevated rounded-xl px-4 py-2.5">
            <span>
              Current Streak: <strong className="text-[var(--ch-green)] text-sm">{hlStreak}</strong>
            </span>
            <span>
              Session Best: <strong className="text-[var(--ch-gold)] text-sm">{hlBest}</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="ch-elevated rounded-2xl p-4 space-y-2 border border-white/10">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--ch-text-muted)]">
                Benchmark Film
              </span>
              <h3 className="ch-display text-xl font-extrabold">{leftHlMovie.title}</h3>
              <p className="text-xs text-[var(--ch-text-muted)]">
                {leftHlMovie.year} · {leftHlMovie.directorName}
              </p>
              <p className="text-2xl font-extrabold text-[var(--ch-gold)] pt-2">
                {hlMetric === 'rating' ? `${leftHlMovie.avgRating.toFixed(1)} ★` : `${leftHlMovie.runtimeMinutes} mins`}
              </p>
            </div>

            <div className="ch-elevated rounded-2xl p-4 space-y-3 border border-emerald-500/35">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--ch-green)]">
                Challenger Film
              </span>
              <h3 className="ch-display text-xl font-extrabold">{rightHlMovie.title}</h3>
              <p className="text-xs text-[var(--ch-text-muted)]">
                {rightHlMovie.year} · {rightHlMovie.directorName}
              </p>
              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => void submitHigherOrLower('higher')}
                  className="inline-flex items-center justify-center gap-1 py-2.5 rounded-lg bg-[var(--ch-green)] text-black text-xs font-extrabold uppercase"
                >
                  <ArrowUp className="h-4 w-4" /> Higher
                </button>
                <button
                  type="button"
                  onClick={() => void submitHigherOrLower('lower')}
                  className="inline-flex items-center justify-center gap-1 py-2.5 rounded-lg bg-red-500/85 text-white text-xs font-extrabold uppercase"
                >
                  <ArrowDown className="h-4 w-4" /> Lower
                </button>
              </div>
            </div>
          </div>

          {hlLastResult && (
            <p
              className={`rounded-xl px-4 py-2.5 text-xs font-bold border ${
                hlLastResult.correct
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-[var(--ch-green)]'
                  : 'bg-red-500/15 border-red-500/40 text-red-300'
              }`}
            >
              {hlLastResult.correct ? '✓ Spot on! ' : '✗ Missed! '}
              {hlLastResult.rightTitle} had {hlLastResult.rightValue}
              {hlMetric === 'rating' ? ' ★' : ' mins'}.
            </p>
          )}
        </section>
      )}

      {/* GAME 3: DAILY CINE-DLE */}
      {activeGame === 'cinedle' && (
        <section className="ch-card rounded-2xl p-5 sm:p-6 space-y-4 max-w-3xl">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-bold text-lg flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[var(--ch-gold)]" /> Daily Cine-dle ({istToday})
              </h2>
              <p className="text-xs text-[var(--ch-text-muted)]">
                Clue: {todayPuzzle?.tanglishHint ?? 'Guess today’s Tamil classic or recent hit!'}
              </p>
            </div>
            <span className="rounded-full bg-[var(--ch-gold-soft)] px-2.5 py-1 text-xs font-bold text-[var(--ch-gold)]">
              {guesses.length}/6
            </span>
          </div>

          {!wonCineDle && guesses.length < 6 && (
            <div className="space-y-2">
              <input
                type="text"
                value={guessFilter}
                onChange={(e) => setGuessFilter(e.target.value)}
                placeholder="Type any Tamil movie (e.g. Vikram, Ghilli, Maharaja, Nayakan)…"
                className="w-full rounded-xl ch-elevated px-3.5 py-2.5 text-sm outline-none"
              />
              <div className="flex flex-wrap gap-1.5">
                {movieSuggestions.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => void handleGuessMovie(m)}
                    className="rounded-full ch-elevated px-3 py-1 text-xs hover:border-emerald-400/50 transition"
                  >
                    {m.title} ({m.year})
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            {guesses.map((g) => (
              <div key={g.guessMovieId} className="grid grid-cols-5 gap-1.5 text-[11px] text-center">
                <div className={`rounded-lg p-2 font-semibold ${g.isCorrect ? 'bg-emerald-500/25 text-emerald-200' : 'ch-elevated'}`}>
                  {g.guessTitle}
                </div>
                <div className={`rounded-lg p-2 ${g.year.status === 'exact' ? 'bg-emerald-500/25 text-emerald-200' : g.year.status === 'close' ? 'bg-amber-500/25 text-amber-200' : 'ch-elevated'}`}>
                  {g.year.value}
                </div>
                <div className={`rounded-lg p-2 truncate ${g.director.status === 'exact' ? 'bg-emerald-500/25 text-emerald-200' : 'ch-elevated'}`}>
                  {g.director.value}
                </div>
                <div className={`rounded-lg p-2 truncate ${g.music.status === 'exact' ? 'bg-emerald-500/25 text-emerald-200' : 'ch-elevated'}`}>
                  {g.music.value}
                </div>
                <div className={`rounded-lg p-2 ${g.genre.status !== 'miss' ? 'bg-amber-500/25 text-amber-200' : 'ch-elevated'}`}>
                  {g.genre.value}
                </div>
              </div>
            ))}
          </div>

          {cineDleMsg && (
            <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/35 p-3 flex items-center justify-between gap-2 text-xs">
              <span className="text-emerald-300 font-semibold">{cineDleMsg}</span>
              <button
                type="button"
                onClick={copyShare}
                className="inline-flex items-center gap-1 rounded-lg bg-[var(--ch-green)] text-black px-2.5 py-1 font-bold"
              >
                <Copy className="h-3 w-3" /> {copiedShare ? 'Copied!' : 'Share'}
              </button>
            </div>
          )}
        </section>
      )}

      {/* GAME 4: SPEED QUIZ */}
      {activeGame === 'quiz' && (
        <section className="ch-card rounded-2xl p-5 sm:p-6 space-y-4 max-w-3xl">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-lg flex items-center gap-2">
              <Zap className="h-4 w-4 text-[var(--ch-gold)]" /> Kollywood Speed Quiz
            </h2>
            <span className="text-xs font-bold text-[var(--ch-green)]">Score: {quizScore}</span>
          </div>

          {quizFinishedMsg ? (
            <div className="rounded-xl ch-elevated p-5 text-center space-y-3">
              <CheckCircle2 className="h-7 w-7 text-[var(--ch-green)] mx-auto" />
              <p className="text-sm font-semibold">{quizFinishedMsg}</p>
              <button
                type="button"
                onClick={() => {
                  setQuizIdx((i) => (i + 5) % Math.max(10, questions.length));
                  setQuizScore(0);
                  setQuizFinishedMsg(null);
                  quizStartRef.current = new Date().getTime();
                }}
                className="px-4 py-2 rounded-lg bg-[var(--ch-green)] text-black text-xs font-bold"
              >
                Play Next 5 Questions
              </button>
            </div>
          ) : activeQuestion ? (
            <div className="space-y-3">
              <p className="text-xs text-[var(--ch-text-muted)]">
                Question {(quizIdx % 5) + 1} of 5 · {activeQuestion.category}
              </p>
              <p className="text-sm font-semibold leading-relaxed">{activeQuestion.prompt}</p>
              <div className="grid grid-cols-1 gap-2">
                {activeQuestion.options.map((opt, idx) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => void handleQuizChoice(idx)}
                    className="text-left rounded-xl ch-elevated px-3.5 py-2.5 text-xs font-medium hover:border-emerald-400/60 transition"
                  >
                    {idx + 1}. {opt}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </section>
      )}

      {/* TAB 5: QUESTS & LEADERBOARD */}
      {activeGame === 'quests' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="ch-card rounded-2xl p-5 space-y-3">
            <h2 className="font-bold text-base flex items-center gap-2">
              <Award className="h-4 w-4 text-[var(--ch-gold)]" /> Daily Quests
            </h2>
            <div className="space-y-2.5">
              {quests.map((q) => {
                const st = progress.find((p) => p.questId === q.id);
                const done = st?.completed ?? false;
                const claimed = st?.claimed ?? false;
                return (
                  <div key={q.id} className="rounded-xl ch-elevated p-3 flex items-center justify-between gap-2 text-xs">
                    <div>
                      <p className="font-semibold">{q.title}</p>
                      <p className="text-[var(--ch-text-muted)]">{q.description}</p>
                    </div>
                    {claimed ? (
                      <span className="text-emerald-400 font-bold">Claimed ✓</span>
                    ) : done ? (
                      <button
                        type="button"
                        onClick={() => void handleClaimQuest(q.id)}
                        className="px-3 py-1.5 rounded-lg bg-[var(--ch-green)] text-black font-bold shrink-0"
                      >
                        Claim +{q.xpReward} XP
                      </button>
                    ) : (
                      <span className="text-[var(--ch-gold)] font-bold shrink-0">+{q.xpReward} XP</span>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          <section className="ch-card rounded-2xl p-5 space-y-3">
            <h2 className="font-bold text-base flex items-center gap-2">
              <Trophy className="h-4 w-4 text-[var(--ch-gold)]" /> Weekly Fan Leaderboard
            </h2>
            <div className="space-y-2">
              {leaderboard.map((u, i) => (
                <div key={u.id} className="rounded-xl ch-elevated p-3 flex items-center justify-between text-xs">
                  <span className="font-semibold">
                    #{i + 1} {u.displayName}{' '}
                    <span className="text-[var(--ch-text-muted)]">@{u.handle}</span>
                  </span>
                  <span className="font-bold text-[var(--ch-green)]">
                    Lv.{u.level} · {u.xp} XP
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
