'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Clock,
  Eye,
  EyeOff,
  Film,
  Flame,
  Plus,
  Share2,
  Shield,
  Star,
  Tv,
  Users,
} from 'lucide-react';
import type {
  ForecastSnapshot,
  IntervalVote,
  LivePost,
  Movie,
  TheatreCheckin,
  VerdictForecast,
} from '@cine-hub/core';
import { useCineHub } from '@/components/providers/CineHubProvider';
import { PosterArt } from '@/components/movies/PosterArt';
import { CountdownTimer } from '@/components/movies/CountdownTimer';
import { FanMoodMeter } from '@/components/movies/FanMoodMeter';
import { VerdictForecastCard } from '@/components/forecast/VerdictForecastCard';
import { PostComposer } from '@/components/feed/PostComposer';
import { LiveThreadPanel } from '@/components/feed/LiveThreadPanel';
import { IntervalPollCard } from '@/components/extras/IntervalPollCard';
import { TheatreCheckinCard } from '@/components/extras/TheatreCheckinCard';
import { ShareCardModal } from '@/components/extras/ShareCardModal';

type DetailTab = 'fdfs' | 'cast' | 'forecast';

export function MovieDetailClient({ movieId }: { movieId: string }) {
  const {
    repo,
    watchedMovieIds,
    watchlistIds,
    toggleWatched,
    toggleWatchlist,
    openLogModal,
  } = useCineHub();

  const [movie, setMovie] = useState<Movie | null>(null);
  const [posts, setPosts] = useState<LivePost[]>([]);
  const [forecast, setForecast] = useState<VerdictForecast | null>(null);
  const [history, setHistory] = useState<ForecastSnapshot[]>([]);
  const [intervalVotes, setIntervalVotes] = useState<IntervalVote[]>([]);
  const [checkins, setCheckins] = useState<TheatreCheckin[]>([]);
  const [shareOpen, setShareOpen] = useState(false);
  const [detailTab, setDetailTab] = useState<DetailTab>('fdfs');
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    const [m, p, f, h, iv, chk] = await Promise.all([
      repo.getMovieById(movieId),
      repo.listLivePosts(movieId),
      repo.getVerdictForecast(movieId),
      repo.getForecastHistory(movieId),
      repo.listIntervalVotes(movieId),
      repo.listTheatreCheckins(movieId),
    ]);
    setMovie(m);
    setPosts(p);
    setForecast(f);
    setHistory(h);
    setIntervalVotes(iv);
    setCheckins(chk);
    setLoading(false);
  }, [repo, movieId]);

  useEffect(() => {
    let active = true;
    async function init() {
      const [m, p, f, h, iv, chk] = await Promise.all([
        repo.getMovieById(movieId),
        repo.listLivePosts(movieId),
        repo.getVerdictForecast(movieId),
        repo.getForecastHistory(movieId),
        repo.listIntervalVotes(movieId),
        repo.listTheatreCheckins(movieId),
      ]);
      if (!active) return;
      setMovie(m);
      setPosts(p);
      setForecast(f);
      setHistory(h);
      setIntervalVotes(iv);
      setCheckins(chk);
      setLoading(false);
    }
    void init();
    const unsub = repo.subscribeToMovieFeed(movieId, () => {
      void loadData();
    });
    return () => {
      active = false;
      unsub();
    };
  }, [loadData, repo, movieId]);

  const hasWatched = watchedMovieIds.includes(movieId);
  const inWatchlist = watchlistIds.includes(movieId);

  // Deterministic Letterboxd-style 10-bar rating histogram shaped around movie.avgRating
  const histogramBars = useMemo(() => {
    const avg = movie?.avgRating ?? 4.0;
    const steps = [0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0];
    const weights = steps.map((s) => Math.exp(-Math.pow(s - avg, 2) / 0.85));
    const maxW = Math.max(...weights);
    return steps.map((star, idx) => ({
      star,
      pct: Math.max(10, Math.round((weights[idx] / maxW) * 100)),
    }));
  }, [movie?.avgRating]);

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-56 rounded-2xl ch-card" />
        <div className="h-32 rounded-2xl ch-card" />
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="ch-card rounded-2xl p-8 text-center space-y-3">
        <Film className="h-8 w-8 mx-auto text-[var(--ch-text-muted)]" />
        <h1 className="text-lg font-bold">Movie not found</h1>
        <Link href="/" className="inline-block text-sm text-[var(--ch-green)] underline">
          Back to Films
        </Link>
      </div>
    );
  }

  const { primary, accent } = movie.posterTheme;

  return (
    <div className="space-y-6">
      <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-[var(--ch-text-muted)] hover:text-[var(--ch-text)]">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Films
      </Link>

      {/* Letterboxd-Style Atmospheric Film Header + 3-Column Layout */}
      <section className="relative overflow-hidden rounded-2xl ch-card p-5 sm:p-7">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-48 opacity-25"
          style={{
            background: `radial-gradient(ellipse at top, ${accent}, ${primary}, transparent 75%)`,
          }}
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Poster + Where to Watch */}
          <div className="lg:col-span-3 space-y-3 max-w-[220px] mx-auto lg:mx-0 w-full">
            <PosterArt movie={movie} />

            <div className="ch-elevated rounded-xl p-3 space-y-2 text-xs">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--ch-text-muted)] flex items-center gap-1.5">
                <Tv className="h-3.5 w-3.5 text-[var(--ch-green)]" />
                Where to Watch
              </p>
              {movie.whereToWatch.inTheatres && (
                <span className="inline-block rounded bg-red-600/20 border border-red-500/40 text-red-200 px-2 py-0.5 text-[11px] font-bold">
                  🎟️ In Theatres Now
                </span>
              )}
              {movie.whereToWatch.ottPlatforms.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {movie.whereToWatch.ottPlatforms.map((plat) => (
                    <span
                      key={plat}
                      className="rounded bg-white/10 px-2 py-0.5 text-[11px] font-semibold"
                    >
                      {plat}
                    </span>
                  ))}
                </div>
              ) : (
                !movie.whereToWatch.inTheatres && (
                  <p className="text-[11px] text-[var(--ch-text-muted)]">Theatrical release window upcoming</p>
                )
              )}
            </div>
          </div>

          {/* Center Column: Film Identity, Credits, Tabs */}
          <div className="lg:col-span-6 space-y-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <CountdownTimer releaseDate={movie.releaseDate} isLiveFdfs={movie.isLiveFdfs} />
                <span className="rounded px-2 py-0.5 ch-elevated text-[11px] font-semibold">
                  {movie.year} · {movie.certification} · {movie.runtimeMinutes} mins
                </span>
              </div>

              <p className="text-sm font-semibold text-[var(--ch-gold)]">{movie.tamilTitle}</p>
              <h1 className="ch-display text-3xl sm:text-4xl font-extrabold tracking-tight">
                {movie.title}
              </h1>
              <p className="text-xs text-[var(--ch-text-muted)]">
                Directed by <strong className="text-[var(--ch-text)]">{movie.directorName}</strong> · Music by{' '}
                <strong className="text-[var(--ch-text)]">{movie.musicDirectorName}</strong>
              </p>
            </div>

            {movie.tagline && (
              <p className="text-xs uppercase tracking-widest text-[var(--ch-green)] font-bold">
                {movie.tagline}
              </p>
            )}

            <p className="text-sm leading-relaxed text-[var(--ch-text)]/90">{movie.synopsis}</p>

            {/* Cast Chips */}
            <div className="space-y-1.5 pt-1">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--ch-text-muted)]">
                Starring &amp; Genres
              </p>
              <div className="flex flex-wrap gap-1.5">
                {movie.castNames.map((actor) => (
                  <span key={actor} className="rounded-md ch-elevated px-2.5 py-1 text-xs font-medium">
                    {actor}
                  </span>
                ))}
                {movie.genres.map((g) => (
                  <span
                    key={g}
                    className="rounded-md bg-white/5 border border-[var(--ch-border)] px-2.5 py-1 text-xs text-[var(--ch-text-muted)]"
                  >
                    {g}
                  </span>
                ))}
              </div>
            </div>

            {/* Fan Mood Snapshot */}
            <div className="pt-1">
              <FanMoodMeter posts={posts} />
            </div>
          </div>

          {/* Right Column: Letterboxd Action Dock + Rating Distribution */}
          <div className="lg:col-span-3 space-y-4">
            <div className="ch-elevated rounded-xl p-3.5 space-y-2.5">
              <button
                type="button"
                onClick={() => openLogModal(movie.id)}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[var(--ch-green)] text-black py-2.5 text-xs font-extrabold uppercase tracking-wider hover:opacity-90 transition"
              >
                <Plus className="h-4 w-4 stroke-[2.5]" />
                Log or Review
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => void toggleWatched(movie.id)}
                  className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold border transition ${
                    hasWatched
                      ? 'bg-emerald-500/20 border-emerald-500/50 text-[var(--ch-green)]'
                      : 'ch-card text-[var(--ch-text-muted)] hover:text-[var(--ch-text)]'
                  }`}
                >
                  {hasWatched ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  {hasWatched ? 'Watched' : 'Watch'}
                </button>

                <button
                  type="button"
                  onClick={() => void toggleWatchlist(movie.id)}
                  className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold border transition ${
                    inWatchlist
                      ? 'bg-sky-500/20 border-sky-500/50 text-[#40BCF4]'
                      : 'ch-card text-[var(--ch-text-muted)] hover:text-[var(--ch-text)]'
                  }`}
                >
                  <Clock className="h-3.5 w-3.5" />
                  {inWatchlist ? 'Listed' : 'Watchlist'}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShareOpen(true)}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg ch-card text-xs font-semibold hover:border-amber-400/50 transition"
              >
                <Share2 className="h-3.5 w-3.5 text-[var(--ch-gold)]" />
                Share Verdict Card
              </button>

              <p className="text-[11px] text-center text-[var(--ch-text-muted)] flex items-center justify-center gap-1 pt-1">
                <Shield className="h-3.5 w-3.5 text-[var(--ch-green)]" />
                {hasWatched ? 'Spoilers unlocked for you' : 'Spoiler Shield blurring plot'}
              </p>
            </div>

            {/* Letterboxd-style 10-bar Rating Distribution */}
            <div className="ch-elevated rounded-xl p-3.5 space-y-2.5">
              <div className="flex items-end justify-between border-b border-[var(--ch-border)] pb-2">
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--ch-text-muted)]">
                    Fan Ratings
                  </p>
                  <p className="text-xs text-[var(--ch-text-muted)]">
                    {movie.ratingCount.toLocaleString()} fans
                  </p>
                </div>
                <p className="text-2xl font-extrabold text-[var(--ch-green)] inline-flex items-center gap-1">
                  {movie.avgRating.toFixed(1)}
                  <Star className="h-4 w-4 fill-current text-[var(--ch-gold)]" />
                </p>
              </div>

              <div className="h-16 flex items-end gap-1 pt-2" aria-label="Rating distribution chart">
                {histogramBars.map((bar) => (
                  <div
                    key={bar.star}
                    title={`${bar.star}★`}
                    className="flex-1 rounded-t bg-gradient-to-t from-[#00E054]/70 to-[#40BCF4]/85 transition-all hover:opacity-100 opacity-85"
                    style={{ height: `${bar.pct}%` }}
                  />
                ))}
              </div>
              <div className="flex justify-between text-[9px] text-[var(--ch-text-muted)] font-mono">
                <span>½★</span>
                <span>★★★</span>
                <span>★★★★★</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Module Tabs: Live FDFS Threads vs Verdict Forecast vs Cast/Trivia */}
      <div className="flex flex-wrap gap-2 border-b border-[var(--ch-border)] pb-3">
        {(
          [
            { id: 'fdfs', label: `Live FDFS Reactions (${posts.length})`, icon: Flame },
            { id: 'forecast', label: 'Verdict Forecast & Interval Poll', icon: Shield },
            { id: 'cast', label: 'Cast, Crew & Trivia', icon: Users },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setDetailTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition ${
                detailTab === t.id
                  ? 'bg-[var(--ch-green)] text-black'
                  : 'ch-elevated text-[var(--ch-text-muted)] hover:text-[var(--ch-text)]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {detailTab === 'fdfs' ? (
        <div className="space-y-6">
          <PostComposer movieId={movie.id} onPosted={() => void loadData()} />
          <LiveThreadPanel
            movieId={movie.id}
            posts={posts}
            hasWatched={hasWatched}
            onUnlockWatched={() => void toggleWatched(movie.id)}
            onRefresh={() => void loadData()}
          />
        </div>
      ) : detailTab === 'forecast' ? (
        <div className="space-y-6">
          {forecast && <VerdictForecastCard forecast={forecast} history={history} />}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <IntervalPollCard movieId={movie.id} votes={intervalVotes} onVoted={() => void loadData()} />
            <TheatreCheckinCard movieId={movie.id} checkins={checkins} onCheckedIn={() => void loadData()} />
          </div>
        </div>
      ) : (
        <div className="ch-card rounded-2xl p-6 space-y-4 text-sm">
          <h2 className="text-base font-bold">Verified Credits &amp; Film Facts</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="ch-elevated rounded-xl p-3">
              <p className="text-[var(--ch-text-muted)]">Director</p>
              <p className="font-bold text-sm mt-0.5">{movie.directorName}</p>
            </div>
            <div className="ch-elevated rounded-xl p-3">
              <p className="text-[var(--ch-text-muted)]">Music Composer</p>
              <p className="font-bold text-sm mt-0.5">{movie.musicDirectorName}</p>
            </div>
            <div className="ch-elevated rounded-xl p-3 sm:col-span-2">
              <p className="text-[var(--ch-text-muted)]">Lead Cast</p>
              <p className="font-bold text-sm mt-0.5">{movie.castNames.join(' · ')}</p>
            </div>
          </div>
          {movie.moodTags.length > 0 && (
            <div className="space-y-2 pt-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--ch-gold)]">
                Vibes &amp; Mood Tags
              </p>
              <div className="flex flex-wrap gap-1.5">
                {movie.moodTags.map((tag) => (
                  <span key={tag} className="rounded-md ch-elevated px-2.5 py-1 text-xs font-semibold">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {shareOpen && forecast && (
        <ShareCardModal movie={movie} forecast={forecast} onClose={() => setShareOpen(false)} />
      )}
    </div>
  );
}
