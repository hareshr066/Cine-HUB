'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Eye, EyeOff, Film, Share2, Shield } from 'lucide-react';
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

export function MovieDetailClient({ movieId }: { movieId: string }) {
  const { repo, watchedMovieIds, toggleWatched } = useCineHub();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [posts, setPosts] = useState<LivePost[]>([]);
  const [forecast, setForecast] = useState<VerdictForecast | null>(null);
  const [history, setHistory] = useState<ForecastSnapshot[]>([]);
  const [intervalVotes, setIntervalVotes] = useState<IntervalVote[]>([]);
  const [checkins, setCheckins] = useState<TheatreCheckin[]>([]);
  const [shareOpen, setShareOpen] = useState(false);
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

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-44 rounded-2xl ch-card" />
        <div className="h-32 rounded-2xl ch-card" />
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="ch-card rounded-2xl p-8 text-center space-y-3">
        <Film className="h-8 w-8 mx-auto text-[var(--ch-text-muted)]" />
        <h1 className="text-lg font-bold">Movie not found</h1>
        <Link href="/" className="inline-block text-sm text-[var(--ch-gold)] underline">
          Back to releases
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-[var(--ch-text-muted)]">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to catalog
      </Link>

      <section className="ch-card rounded-2xl p-4 sm:p-6 flex flex-col sm:flex-row gap-5">
        <div className="w-40 sm:w-48 mx-auto sm:mx-0 shrink-0">
          <PosterArt movie={movie} />
        </div>

        <div className="flex-1 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <CountdownTimer releaseDate={movie.releaseDate} isLiveFdfs={movie.isLiveFdfs} />
            <span className="rounded-full ch-elevated px-2.5 py-1 text-xs font-medium">
              {movie.certification} · {movie.runtimeMinutes} mins · {movie.genres.join(' / ')}
            </span>
          </div>

          <div>
            <p className="text-sm font-medium text-[var(--ch-gold)]">{movie.tamilTitle}</p>
            <h1 className="ch-display text-2xl sm:text-3xl font-bold">{movie.title}</h1>
          </div>

          <p className="text-sm leading-relaxed">{movie.synopsis}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[var(--ch-text-muted)] pt-1">
            <div><strong className="text-[var(--ch-text)]">Director:</strong> {movie.directorName}</div>
            <div><strong className="text-[var(--ch-text)]">Music:</strong> {movie.musicDirectorName}</div>
            <div className="sm:col-span-2"><strong className="text-[var(--ch-text)]">Cast:</strong> {movie.castNames.join(', ')}</div>
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => void toggleWatched(movie.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold ${
                hasWatched
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-[var(--ch-gold)] text-black'
              }`}
            >
              {hasWatched ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              {hasWatched ? "I've watched it ✓" : 'Mark as watched'}
            </button>

            <button
              type="button"
              onClick={() => setShareOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl ch-elevated text-xs font-semibold"
            >
              <Share2 className="h-4 w-4 text-[var(--ch-gold)]" /> Share Review Card
            </button>

            <span className="inline-flex items-center gap-1.5 text-xs text-[var(--ch-text-muted)]">
              <Shield className="h-4 w-4 text-[var(--ch-gold)]" />
              {hasWatched ? 'All reactions unlocked' : 'Spoilers blurred until watched'}
            </span>
          </div>
        </div>
      </section>

      <FanMoodMeter posts={posts} />
      {forecast && <VerdictForecastCard forecast={forecast} history={history} />}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <IntervalPollCard movieId={movie.id} votes={intervalVotes} onVoted={() => void loadData()} />
        <TheatreCheckinCard movieId={movie.id} checkins={checkins} onCheckedIn={() => void loadData()} />
      </div>

      <PostComposer movieId={movie.id} onPosted={() => void loadData()} />
      <LiveThreadPanel
        movieId={movie.id}
        posts={posts}
        hasWatched={hasWatched}
        onUnlockWatched={() => void toggleWatched(movie.id)}
        onRefresh={() => void loadData()}
      />

      {shareOpen && forecast && (
        <ShareCardModal movie={movie} forecast={forecast} onClose={() => setShareOpen(false)} />
      )}
    </div>
  );
}
