'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Award, CheckCircle2, Copy, Flame, Gamepad2, Sparkles, Trophy, Zap } from 'lucide-react';
import {
  buildCineDleShareCard,
  evaluateCineDleGuess,
  getDailyPuzzleForIstDate,
  getIstDateString,
  scoreQuizAnswer,
  type CineDleGuessResult,
  type DailyPuzzle,
  type Movie,
  type Quest,
  type QuizQuestion,
  type User,
  type UserQuestProgress,
} from '@cine-hub/core';
import { useCineHub } from '@/components/providers/CineHubProvider';

export default function ArcadePage() {
  const { repo, user, setAuthModalOpen, refreshSession } = useCineHub();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [puzzles, setPuzzles] = useState<DailyPuzzle[]>([]);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [quests, setQuests] = useState<Quest[]>([]);
  const [progress, setProgress] = useState<UserQuestProgress[]>([]);
  const [leaderboard, setLeaderboard] = useState<User[]>([]);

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
    () => movies.find((m) => m.id === todayPuzzle?.targetMovieId) ?? movies[0],
    [movies, todayPuzzle]
  );

  const guessOptions = useMemo(() => {
    const q = guessFilter.trim().toLowerCase();
    const list = q
      ? movies.filter(
          (m) =>
            m.title.toLowerCase().includes(q) ||
            m.tamilTitle.includes(guessFilter.trim()) ||
            m.heroName.toLowerCase().includes(q)
        )
      : movies.slice(0, 12);
    return list.slice(0, 12);
  }, [movies, guessFilter]);

  const handleGuessMovie = async (guessMovie: Movie) => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    if (!targetMovie || wonCineDle || guesses.length >= 6) return;
    const res = evaluateCineDleGuess(guessMovie, targetMovie);
    const next = [...guesses, res];
    setGuesses(next);

    if (res.isCorrect || next.length >= 6) {
      setWonCineDle(res.isCorrect);
      const xp = res.isCorrect ? 80 : 25;
      const share = buildCineDleShareCard(istToday, next, res.isCorrect);
      await repo.recordGameResult({
        game: 'cine_dle',
        istDate: istToday,
        won: res.isCorrect,
        score: res.isCorrect ? (7 - next.length) * 20 : 10,
        xpEarned: xp,
        attempts: next.length,
        shareSummary: share,
      });
      await refreshSession();
      await load();
      setCineDleMsg(
        res.isCorrect
          ? `Solved "${targetMovie.title}" in ${next.length}/6! +${xp} XP & Daily Quest updated.`
          : `Answer was "${targetMovie.title}". +${xp} XP for playing!`
      );
    }
  };

  const handleAnswerQuiz = useCallback(async (optionIdx: number) => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    const q = questions[quizIdx % questions.length];
    if (!q) return;
    const nowMs = new Date().getTime();
    const elapsed = Math.max(300, nowMs - (quizStartRef.current || nowMs - 2000));
    const check = scoreQuizAnswer({
      selectedIndex: optionIdx,
      correctIndex: q.correctIndex,
      elapsedMs: elapsed,
    });
    const nextScore = quizScore + check.points;
    setQuizScore(nextScore);

    if ((quizIdx + 1) % 5 === 0) {
      const won = nextScore >= 200;
      const xp = won ? 75 : 30;
      await repo.recordGameResult({
        game: 'duel',
        istDate: istToday,
        won,
        score: nextScore,
        xpEarned: xp,
        attempts: 5,
        shareSummary: `Cine Hub Speed Quiz: ${nextScore} pts`,
      });
      await refreshSession();
      await load();
      setQuizFinishedMsg(`5-Question Run Complete! Score: ${nextScore} pts · +${xp} XP`);
      setQuizScore(0);
    }
    setQuizIdx((i) => i + 1);
    quizStartRef.current = new Date().getTime();
  }, [user, setAuthModalOpen, questions, quizIdx, quizScore, repo, istToday, refreshSession, load]);

  const currentQuestion = questions[quizIdx % Math.max(1, questions.length)];

  return (
    <div className="space-y-6">
      {/* Arcade Header */}
      <section className="ch-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ch-gold-soft)] px-3 py-1 text-xs font-semibold text-[var(--ch-gold)]">
            <Gamepad2 className="h-3.5 w-3.5" />
            Daily Kollywood Arcade · IST {istToday}
          </div>
          <h1 className="ch-display text-2xl font-bold">Daily Cine-dle &amp; Trivia Quests</h1>
          <p className="text-sm text-[var(--ch-text-muted)]">
            Keep your daily streak alive even between big Friday releases — earn XP, unlock Quiz Champ, and claim quest chests.
          </p>
        </div>
        <div className="ch-elevated rounded-2xl px-4 py-3 text-center shrink-0">
          <span className="text-xs text-[var(--ch-text-muted)] block">Streak &amp; XP</span>
          <span className="text-lg font-extrabold text-[var(--ch-gold)] flex items-center gap-1.5 justify-center">
            <Flame className="h-4 w-4 text-orange-400" />
            {user?.streakDays ?? 0}d · {user?.xp ?? 0} XP
          </span>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Cine-dle */}
        <section className="ch-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[var(--ch-gold)]" />
                Daily Cine-dle ({guesses.length}/6)
              </h2>
              <p className="text-xs text-[var(--ch-text-muted)]">
                Guess today’s Tamil film · 🟩 Exact · 🟨 Close · ↑/↓ Year &amp; Runtime
              </p>
            </div>
            {todayPuzzle && (
              <span className="ch-elevated rounded-xl px-2.5 py-1 text-xs font-semibold">
                Hint: {todayPuzzle.emojiClue}
              </span>
            )}
          </div>

          {guesses.length > 0 && (
            <div className="space-y-2">
              {guesses.map((g, idx) => (
                <div key={`${g.guessMovieId}-${idx}`} className="ch-elevated rounded-xl p-2.5 space-y-1.5 text-xs">
                  <div className="font-bold flex items-center justify-between">
                    <span>{idx + 1}. {g.guessTitle}</span>
                    {g.isCorrect && <span className="text-emerald-400">✓ Solved!</span>}
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 text-[11px]">
                    {[
                      { k: 'Year', v: `${g.year.value} ${g.year.direction === 'up' ? '↑' : g.year.direction === 'down' ? '↓' : '✓'}`, s: g.year.status },
                      { k: 'Genre', v: g.genre.value, s: g.genre.status },
                      { k: 'Hero', v: g.hero.value.split(' ')[0], s: g.hero.status },
                      { k: 'Dir', v: g.director.value.split(' ')[0], s: g.director.status },
                      { k: 'Music', v: g.music.value.split(' ')[0], s: g.music.status },
                      { k: 'Mins', v: `${g.runtime.value}m ${g.runtime.direction === 'up' ? '↑' : g.runtime.direction === 'down' ? '↓' : '✓'}`, s: g.runtime.status },
                    ].map((cell) => (
                      <div
                        key={cell.k}
                        className={`rounded-lg p-1.5 border text-center ${
                          cell.s === 'exact'
                            ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-200'
                            : cell.s === 'close'
                              ? 'bg-amber-500/20 border-amber-500/40 text-amber-200'
                              : 'bg-white/5 border-white/10 text-[var(--ch-text-muted)]'
                        }`}
                      >
                        <span className="block text-[9px] uppercase opacity-75">{cell.k}</span>
                        <span className="font-semibold truncate block">{cell.v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {cineDleMsg && (
            <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/30 p-3 text-xs text-emerald-300 flex items-center justify-between gap-2">
              <span>{cineDleMsg}</span>
              <button
                type="button"
                onClick={async () => {
                  const card = buildCineDleShareCard(istToday, guesses, wonCineDle);
                  await navigator.clipboard?.writeText(card);
                  setCopiedShare(true);
                  setTimeout(() => setCopiedShare(false), 2000);
                }}
                className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-semibold inline-flex items-center gap-1 shrink-0"
              >
                <Copy className="h-3 w-3" /> {copiedShare ? 'Copied!' : 'Share Grid'}
              </button>
            </div>
          )}

          {!wonCineDle && guesses.length < 6 && (
            <div className="space-y-2.5">
              <input
                type="text"
                value={guessFilter}
                onChange={(e) => setGuessFilter(e.target.value)}
                placeholder="Filter Tamil films to guess (e.g. Vetri, Marudham)..."
                className="w-full rounded-xl ch-elevated px-3 py-2 text-xs"
              />
              <div className="flex flex-wrap gap-1.5">
                {guessOptions.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => void handleGuessMovie(m)}
                    className="px-2.5 py-1.5 rounded-xl ch-elevated text-xs font-semibold hover:border-amber-500/50 transition"
                  >
                    {m.title} ({m.year})
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Speed Trivia Quiz */}
        <section className="ch-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold flex items-center gap-2">
                <Zap className="h-4 w-4 text-[var(--ch-gold)]" />
                Kollywood 5-Q Speed Quiz
              </h2>
              <p className="text-xs text-[var(--ch-text-muted)]">
                Powered by {questions.length} Tamil cinema questions · Round {(quizIdx % 5) + 1}/5
              </p>
            </div>
            <span className="ch-elevated px-3 py-1 rounded-xl text-xs font-bold text-[var(--ch-gold)]">
              {quizScore} pts
            </span>
          </div>

          {quizFinishedMsg && (
            <div className="rounded-xl bg-amber-500/15 border border-amber-500/35 p-3 text-xs text-amber-200">
              {quizFinishedMsg}
            </div>
          )}

          {currentQuestion && (
            <div className="ch-elevated rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between text-[11px] text-[var(--ch-text-muted)]">
                <span className="uppercase font-bold text-[var(--ch-gold)]">
                  {currentQuestion.category} · {currentQuestion.eraTag}
                </span>
                <span>{currentQuestion.difficulty}</span>
              </div>
              <p className="text-sm font-bold">{currentQuestion.prompt}</p>
              {currentQuestion.tamilPrompt && (
                <p className="text-xs text-[var(--ch-text-muted)]">{currentQuestion.tamilPrompt}</p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                {currentQuestion.options.map((opt, idx) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => void handleAnswerQuiz(idx)}
                    className="p-2.5 rounded-xl bg-white/5 hover:bg-amber-500/20 border border-[var(--ch-border)] text-left text-xs font-semibold transition"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Daily Quests & XP Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="ch-card rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <Award className="h-4 w-4 text-[var(--ch-gold)]" />
            Today’s Quests
          </h2>
          <div className="space-y-2">
            {quests.map((q) => {
              const qp = progress.find((p) => p.questId === q.id);
              const canClaim = Boolean(qp?.completed && !qp?.claimed);
              return (
                <div key={q.id} className="ch-elevated rounded-xl p-3 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <p className="font-bold">{q.title}</p>
                    <p className="text-[var(--ch-text-muted)]">
                      {q.tamilTitle} · {qp?.progress ?? 0}/{q.targetCount} · +{q.xpReward} XP
                    </p>
                  </div>
                  {canClaim ? (
                    <button
                      type="button"
                      onClick={() => void repo.claimQuestReward(q.id).then(refreshSession).then(load)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-500 text-black font-bold"
                    >
                      Claim Chest
                    </button>
                  ) : qp?.claimed ? (
                    <span className="inline-flex items-center gap-1 text-emerald-400 font-bold">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Claimed
                    </span>
                  ) : (
                    <span className="text-[var(--ch-text-muted)]">In Progress</span>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section className="ch-card rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <Trophy className="h-4 w-4 text-[var(--ch-gold)]" />
            Top Kollywood Fans (XP Leaderboard)
          </h2>
          <div className="space-y-2">
            {leaderboard.map((u, idx) => (
              <div key={u.id} className="ch-elevated rounded-xl p-3 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <span className="font-extrabold text-[var(--ch-gold)] w-5">#{idx + 1}</span>
                  <div>
                    <p className="font-bold">{u.displayName}</p>
                    <p className="text-[var(--ch-text-muted)]">Lv.{u.level} {u.levelTitle} · 🔥 {u.streakDays}d</p>
                  </div>
                </div>
                <span className="font-bold text-[var(--ch-gold)]">{u.xp} XP</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
