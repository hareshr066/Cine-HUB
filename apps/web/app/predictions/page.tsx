'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Award, CheckCircle2, Clock, Film, Music, Sparkles, Trophy, Users } from 'lucide-react';
import { BADGE_DEFINITIONS, type Movie, type Prediction, type VerdictForecast, type VerdictLabel } from '@cine-hub/core';
import { useCineHub } from '@/components/providers/CineHubProvider';
import { PosterArt, getGenreBadgeClass } from '@/components/movies/PosterArt';

const VERDICTS: VerdictLabel[] = ['Blockbuster', 'Hit', 'Average', 'Flop'];

export default function PredictionsPage() {
  const { repo, user, setAuthModalOpen, refreshSession } = useCineHub();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [allPredictions, setAllPredictions] = useState<Prediction[]>([]);
  const [forecasts, setForecasts] = useState<Record<string, VerdictForecast>>({});
  const [feedback, setFeedback] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [m, p] = await Promise.all([repo.listMovies(), repo.listPredictions()]);
    const targetMovies = m.slice(0, 8);
    const fEntries = await Promise.all(
      targetMovies.map(async (mv) => [mv.id, await repo.getVerdictForecast(mv.id)] as const)
    );
    const fMap: Record<string, VerdictForecast> = {};
    for (const [id, f] of fEntries) fMap[id] = f;
    setMovies(targetMovies);
    setAllPredictions(p);
    setForecasts(fMap);
  }, [repo]);

  useEffect(() => {
    let active = true;
    async function init() {
      const [m, p] = await Promise.all([repo.listMovies(), repo.listPredictions()]);
      const targetMovies = m.slice(0, 8);
      const fEntries = await Promise.all(
        targetMovies.map(async (mv) => [mv.id, await repo.getVerdictForecast(mv.id)] as const)
      );
      if (!active) return;
      const fMap: Record<string, VerdictForecast> = {};
      for (const [id, f] of fEntries) fMap[id] = f;
      setMovies(targetMovies);
      setAllPredictions(p);
      setForecasts(fMap);
    }
    void init();
    return () => {
      active = false;
    };
  }, [repo]);

  const myPredictions = useMemo(
    () => (user ? allPredictions.filter((p) => p.userId === user.id) : []),
    [allPredictions, user]
  );

  const handlePredict = async (movieId: string, verdict: VerdictLabel) => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    await repo.submitPrediction(movieId, verdict, '150Cr+');
    setFeedback(
      `Locked in "${verdict}"! +20 XP now · +75 Bonus XP if the settled box-office verdict matches.`
    );
    await refreshSession();
    await load();
  };

  const handleResolveMovie = async (movieId: string, settledVerdict: VerdictLabel) => {
    const res = await repo.resolvePredictionsForMovie(movieId, settledVerdict);
    await refreshSession();
    await load();
    setFeedback(
      `Settled ${movieId} as "${settledVerdict}" (${res.resolvedCount} predictions resolved). ${
        res.bonusAwardedToCurrentUser > 0
          ? `You earned +${res.bonusAwardedToCurrentUser} Bonus XP!`
          : ''
      }`
    );
  };

  return (
    <div className="space-y-6">
      <section className="ch-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ch-gold-soft)] px-3 py-1 text-xs font-semibold text-[var(--ch-gold)]">
            <Trophy className="h-3.5 w-3.5" />
            High-Stakes Verdict Prediction League
          </div>
          <h1 className="ch-display text-2xl font-bold">Predict Verdicts &amp; Beat Community Consensus</h1>
          <p className="text-sm text-[var(--ch-text-muted)]">
            Lock your call before FDFS opens: earn +20 XP on lock-in and +75 Bonus XP when your prediction matches the final verdict.
          </p>
        </div>
        <div className="ch-elevated rounded-2xl px-4 py-3 text-center shrink-0">
          <span className="text-xs text-[var(--ch-text-muted)] block">Your Fan XP</span>
          <span className="text-2xl font-extrabold text-[var(--ch-gold)]">{user?.xp ?? 0} XP</span>
        </div>
      </section>

      {feedback && (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/30 p-3 text-xs text-emerald-300">
          {feedback}
        </div>
      )}

      {/* Prediction Cards with Consensus Bars, Deadlines & Rich Credits */}
      <section className="space-y-3">
        <h2 className="text-sm font-bold">Active Verdict Markets</h2>
        <div className="space-y-4">
          {movies.map((m) => {
            const mine = myPredictions.find((p) => p.movieId === m.id);
            const moviePreds = allPredictions.filter((p) => p.movieId === m.id);
            const totalVotes = moviePreds.length;
            const consensus = VERDICTS.map((v) => {
              const count = moviePreds.filter((p) => p.predictedVerdict === v).length;
              return { verdict: v, count, pct: totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0 };
            });
            const topConsensus = [...consensus].sort((a, b) => b.pct - a.pct)[0];
            const forecast = forecasts[m.id];

            return (
              <div key={m.id} className="ch-card rounded-2xl p-4 flex flex-col md:flex-row gap-4">
                <div className="flex items-start gap-3.5 flex-1">
                  <PosterArt movie={m} compact />
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${getGenreBadgeClass(m.genres[0] ?? 'Drama')}`}>
                        {m.genres[0]}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full ch-elevated px-2.5 py-0.5 text-[10px] text-[var(--ch-text-muted)]">
                        <Clock className="h-3 w-3 text-[var(--ch-gold)]" />
                        {m.isLiveFdfs ? 'FDFS Live · Settling Soon' : `Locks before ${m.releaseDate.slice(0, 10)} 4AM FDFS`}
                      </span>
                    </div>

                    <div>
                      <p className="text-xs text-[var(--ch-gold)]">{m.tamilTitle}</p>
                      <h3 className="text-base font-bold">{m.title} ({m.year})</h3>
                    </div>

                    <div className="flex flex-wrap gap-2 text-[11px] text-[var(--ch-text-muted)]">
                      <span className="inline-flex items-center gap-1">
                        <Film className="h-3 w-3 text-[var(--ch-gold)]" />
                        Dir. {m.directorName}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Music className="h-3 w-3 text-sky-400" />
                        {m.musicDirectorName}
                      </span>
                    </div>

                    {/* Community Consensus Bar */}
                    <div className="ch-elevated rounded-xl p-2.5 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <Users className="h-3.5 w-3.5 text-[var(--ch-gold)]" />
                          Community Consensus ({totalVotes} fans)
                        </span>
                        <span className="text-[var(--ch-gold)] font-bold">
                          {topConsensus && totalVotes > 0
                            ? `${topConsensus.pct}% predict ${topConsensus.verdict}`
                            : 'Be the first to call it'}
                        </span>
                      </div>
                      <div className="flex h-2 rounded-full overflow-hidden bg-white/10">
                        {consensus.map((c) => {
                          if (c.pct === 0) return null;
                          const color =
                            c.verdict === 'Blockbuster'
                              ? 'bg-emerald-400'
                              : c.verdict === 'Hit'
                                ? 'bg-amber-400'
                                : c.verdict === 'Average'
                                  ? 'bg-sky-400'
                                  : 'bg-red-400';
                          return <div key={c.verdict} className={color} style={{ width: `${c.pct}%` }} title={`${c.verdict}: ${c.pct}%`} />;
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Column */}
                <div className="flex flex-col justify-between gap-3 md:w-64 shrink-0">
                  <div className="grid grid-cols-2 gap-2">
                    {VERDICTS.map((v) => {
                      const active = mine?.predictedVerdict === v;
                      return (
                        <button
                          key={v}
                          type="button"
                          disabled={Boolean(mine?.resolved)}
                          onClick={() => void handlePredict(m.id, v)}
                          className={`px-3 py-2 rounded-xl text-xs font-semibold border transition ${
                            active
                              ? 'bg-[var(--ch-gold)] text-black border-amber-400'
                              : 'ch-elevated hover:border-amber-500/40 disabled:opacity-50'
                          }`}
                        >
                          {v}
                        </button>
                      );
                    })}
                  </div>

                  <div className="text-[11px] flex items-center justify-between gap-2">
                    {mine?.resolved ? (
                      <span className="text-emerald-400 font-bold">
                        ✓ Settled! +{mine.pointsAwarded ?? 0} Bonus XP
                      </span>
                    ) : (
                      <span className="text-[var(--ch-text-muted)]">
                        <Sparkles className="inline h-3 w-3 text-[var(--ch-gold)] mr-1" />
                        +75 Bonus XP if accurate
                      </span>
                    )}
                    {mine && !mine.resolved && forecast && (
                      <button
                        type="button"
                        onClick={() => void handleResolveMovie(m.id, forecast.verdict)}
                        className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 font-semibold text-[10px]"
                      >
                        Settle ({forecast.verdict})
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 12 Badges Showcase */}
      <section className="space-y-3">
        <h2 className="text-sm font-bold flex items-center gap-2">
          <Award className="h-4 w-4 text-[var(--ch-gold)]" />
          12 Kollywood Fan Badges
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {Object.values(BADGE_DEFINITIONS).map((badge) => {
            const earned = user?.badges.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`ch-card rounded-2xl p-4 space-y-1.5 border ${
                  earned ? 'border-amber-500/50 bg-[var(--ch-gold-soft)]' : 'opacity-65'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl">{badge.emoji}</span>
                  {earned && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Earned
                    </span>
                  )}
                </div>
                <p className="text-sm font-bold">{badge.name}</p>
                <p className="text-[11px] text-[var(--ch-gold)]">{badge.tamilName}</p>
                <p className="text-xs text-[var(--ch-text-muted)]">{badge.description}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
