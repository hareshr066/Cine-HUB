'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Calendar,
  Eye,
  EyeOff,
  Film,
  Flame,
  Search,
  Shield,
  Smartphone,
  Sparkles,
  Star,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  searchMoviesTamilAndTanglish,
  type Movie,
  type ReleaseCategory,
  type VerdictForecast,
} from '@cine-hub/core';
import { useCineHub } from '@/components/providers/CineHubProvider';
import { PosterArt, getGenreBadgeClass } from '@/components/movies/PosterArt';
import { CountdownTimer } from '@/components/movies/CountdownTimer';

export default function HomePage() {
  const { repo, watchedMovieIds, toggleWatched } = useCineHub();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [forecasts, setForecasts] = useState<Record<string, VerdictForecast>>({});
  const [activeTab, setActiveTab] = useState<ReleaseCategory | 'all'>('all');
  const [moodFilter, setMoodFilter] = useState<string>('All');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      const list = await repo.listMovies();
      const top = list.slice(0, 12);
      const fEntries = await Promise.all(
        top.map(async (m) => [m.id, await repo.getVerdictForecast(m.id)] as const)
      );
      if (!active) return;
      const map: Record<string, VerdictForecast> = {};
      for (const [id, f] of fEntries) map[id] = f;
      setMovies(list);
      setForecasts(map);
      setLoading(false);
    }
    void load();
    return () => {
      active = false;
    };
  }, [repo]);

  const liveMovies = useMemo(() => movies.filter((m) => m.isLiveFdfs), [movies]);

  const filteredMovies = useMemo(() => {
    let base = searchMoviesTamilAndTanglish(movies, query);
    if (activeTab !== 'all') base = base.filter((m) => m.category === activeTab);
    if (moodFilter !== 'All') {
      base = base.filter((m) => m.moodTags.includes(moodFilter as Movie['moodTags'][number]));
    }
    return base.slice(0, 18);
  }, [movies, query, activeTab, moodFilter]);

  return (
    <div className="space-y-7">
      {/* Cinematic Spotlight Hero */}
      <section className="ch-card rounded-3xl p-6 sm:p-8 relative overflow-hidden">
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full opacity-25 blur-3xl"
          style={{ background: 'radial-gradient(circle, #f5b942, transparent 70%)' }}
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-[var(--ch-gold-soft)] border border-amber-500/30 px-3.5 py-1 text-xs font-semibold text-[var(--ch-gold)]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Tamil Cinema Diary · Daily Arcade · FDFS Live</span>
            </div>

            <h1 className="ch-display text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              My Tamil Cinema Life, Tracked, Shared &amp; Fun.
            </h1>

            <p className="text-sm text-[var(--ch-text-muted)] leading-relaxed">
              Rate films in half-stars, browse 42 Tamil releases &amp; classics, protect your first-day experience with Spoiler Shield, and challenge friends in Daily Cine-dle.
            </p>

            {/* Quick User-Friendly Onboarding Chips */}
            <div className="flex flex-wrap gap-2 pt-1 text-xs">
              <span className="ch-elevated rounded-full px-3 py-1.5 inline-flex items-center gap-1.5">
                <Shield className="h-3.5 w-3.5 text-emerald-400" />
                Spoiler Shield ON by default
              </span>
              <span className="ch-elevated rounded-full px-3 py-1.5 inline-flex items-center gap-1.5">
                <Flame className="h-3.5 w-3.5 text-[var(--ch-gold)]" />
                Tamil / English / Tanglish
              </span>
            </div>
          </div>

          {/* Mobile App Showcase Card */}
          <div className="ch-elevated rounded-2xl p-4 sm:p-5 space-y-3 min-w-[260px] border-amber-500/25">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-[var(--ch-gold-soft)] flex items-center justify-center text-[var(--ch-gold)]">
                <Smartphone className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-[var(--ch-gold)]">Primary Mobile App</p>
                <p className="text-[11px] text-[var(--ch-text-muted)]">Expo iOS &amp; Android + 10 Games</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <a
                href="http://localhost:8081"
                target="_blank"
                rel="noreferrer"
                className="rounded-xl bg-[var(--ch-gold)] text-black font-bold py-2 px-3 text-center hover:opacity-90 transition"
              >
                Open Mobile App
              </a>
              <Link
                href="/arcade"
                className="rounded-xl bg-white/10 hover:bg-white/15 font-semibold py-2 px-3 text-center transition"
              >
                Play Daily Cine-dle
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Live FDFS Spotlight Strip */}
      {liveMovies.length > 0 && (
        <section aria-label="Live FDFS Releases" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500 animate-live-dot" />
              Happening Now · FDFS Live Theatres
            </h2>
            <span className="text-xs text-[var(--ch-text-muted)]">
              Spoiler-shielded until you mark watched
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {liveMovies.map((m) => {
              const f = forecasts[m.id];
              const watched = watchedMovieIds.includes(m.id);
              return (
                <div
                  key={m.id}
                  className="ch-card rounded-2xl p-4 flex items-center gap-4 border-red-500/30"
                >
                  <PosterArt movie={m} compact />
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[var(--ch-gold)] truncate">
                        {m.tamilTitle}
                      </span>
                      {f && (
                        <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-bold text-emerald-300 shrink-0">
                          {f.verdict} · {f.confidence}%
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-bold truncate">{m.title}</h3>
                    <p className="text-xs text-[var(--ch-text-muted)] truncate">
                      Dir. {m.directorName} · {m.musicDirectorName}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <Link
                        href={`/movies/${m.id}`}
                        className="px-3 py-1.5 rounded-xl bg-[var(--ch-gold)] text-black text-xs font-bold hover:opacity-90"
                      >
                        Enter Live Thread →
                      </Link>
                      <button
                        type="button"
                        onClick={() => void toggleWatched(m.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                          watched
                            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                            : 'ch-elevated text-[var(--ch-text-muted)] hover:text-[var(--ch-text)]'
                        }`}
                      >
                        {watched ? 'Watched ✓' : 'Mark Watched'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Search + Release Tabs + Mood Filter */}
      <section className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-[var(--ch-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Tamil movies, actors, directors (e.g. vetri, விக்ரம், madurai)..."
              className="w-full rounded-xl ch-card pl-10 pr-9 py-2.5 text-sm"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--ch-text-muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5 items-center">
            {['All', 'Mass', 'Thriller', 'Feel-good', 'Underrated'].map((mood) => (
              <button
                key={mood}
                type="button"
                onClick={() => setMoodFilter(mood)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold transition ${
                  moodFilter === mood
                    ? 'bg-white/20 text-[var(--ch-text)] border border-white/25'
                    : 'ch-card text-[var(--ch-text-muted)] hover:text-[var(--ch-text)]'
                }`}
              >
                {mood}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2" role="tablist">
          {(
            [
              { id: 'all', label: `All Catalog (${movies.length})` },
              { id: 'now_releasing', label: 'Now Releasing' },
              { id: 'upcoming', label: 'Upcoming' },
              { id: 'pongal_calendar', label: 'Pongal Calendar' },
              { id: 'catalog', label: 'Classics & Gems' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                activeTab === tab.id
                  ? 'bg-[var(--ch-gold)] text-black'
                  : 'ch-card text-[var(--ch-text-muted)] hover:text-[var(--ch-text)]'
              }`}
            >
              {tab.id === 'pongal_calendar' && <Calendar className="h-3.5 w-3.5" />}
              {tab.id === 'now_releasing' && <Film className="h-3.5 w-3.5" />}
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {/* Movie Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="ch-card rounded-2xl p-4 h-80 animate-pulse" />
          ))}
        </div>
      ) : filteredMovies.length === 0 ? (
        <div className="ch-card rounded-2xl p-8 text-center space-y-2">
          <p className="text-sm font-bold">No Tamil films match “{query}”</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setActiveTab('all');
              setMoodFilter('All');
            }}
            className="px-4 py-2 rounded-xl bg-[var(--ch-gold)] text-black text-xs font-bold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredMovies.map((movie) => {
            const forecast = forecasts[movie.id];
            const isWatched = watchedMovieIds.includes(movie.id);
            return (
              <Link
                key={movie.id}
                href={`/movies/${movie.id}`}
                className="ch-card-interactive rounded-2xl p-3.5 flex flex-col gap-3"
              >
                <PosterArt movie={movie} />
                <div className="space-y-2 px-1 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <CountdownTimer releaseDate={movie.releaseDate} isLiveFdfs={movie.isLiveFdfs} />
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          isWatched
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : 'ch-elevated text-[var(--ch-text-muted)]'
                        }`}
                      >
                        {isWatched ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                        {isWatched ? 'Watched' : 'Shielded'}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
                      {movie.genres.slice(0, 2).map((g) => (
                        <span
                          key={g}
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getGenreBadgeClass(g)}`}
                        >
                          {g}
                        </span>
                      ))}
                    </div>
                    <p className="mt-2 text-xs text-[var(--ch-text-muted)]">
                      <span className="text-[var(--ch-text)] font-medium">Dir.</span> {movie.directorName} ·{' '}
                      <span className="text-[var(--ch-text)] font-medium">Music</span> {movie.musicDirectorName}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-[var(--ch-border)] flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1 font-semibold text-[var(--ch-gold)]">
                      {forecast ? (
                        <>
                          <TrendingUp className="h-3.5 w-3.5" />
                          {forecast.verdict} ({forecast.confidence}%)
                        </>
                      ) : (
                        <>
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {movie.avgRating.toFixed(1)}★ ({movie.ratingCount})
                        </>
                      )}
                    </span>
                    <span className="text-[var(--ch-text-muted)]">{movie.year} →</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
