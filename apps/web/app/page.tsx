'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  Clock,
  Eye,
  Gamepad2,
  ListVideo,
  Plus,
  Search,
  Shield,
  Sparkles,
  Star,
  TrendingUp,
} from 'lucide-react';
import {
  searchMoviesTamilAndTanglish,
  type ActivityEvent,
  type Movie,
  type MovieList,
  type ReleaseCategory,
  type VerdictForecast,
} from '@cine-hub/core';
import { useCineHub } from '@/components/providers/CineHubProvider';
import { PosterArt } from '@/components/movies/PosterArt';
import { CountdownTimer } from '@/components/movies/CountdownTimer';

export default function HomePage() {
  const {
    repo,
    watchedMovieIds,
    watchlistIds,
    toggleWatched,
    toggleWatchlist,
    openLogModal,
    globalSearch,
    setGlobalSearch,
  } = useCineHub();

  const [movies, setMovies] = useState<Movie[]>([]);
  const [lists, setLists] = useState<MovieList[]>([]);
  const [activity, setActivity] = useState<ActivityEvent[]>([]);
  const [forecasts, setForecasts] = useState<Record<string, VerdictForecast>>({});
  const [activeTab, setActiveTab] = useState<ReleaseCategory | 'all'>('all');
  const [decadeFilter, setDecadeFilter] = useState<string>('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      const [movieList, listData, feedData] = await Promise.all([
        repo.listMovies(),
        repo.listMovieLists(),
        repo.listActivityFeed(),
      ]);
      const top = movieList.slice(0, 10);
      const fEntries = await Promise.all(
        top.map(async (m) => [m.id, await repo.getVerdictForecast(m.id)] as const)
      );
      if (!active) return;
      const map: Record<string, VerdictForecast> = {};
      for (const [id, f] of fEntries) map[id] = f;
      setMovies(movieList);
      setLists(listData);
      setActivity(feedData.slice(0, 6));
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
    let base = searchMoviesTamilAndTanglish(movies, globalSearch);
    if (activeTab !== 'all') base = base.filter((m) => m.category === activeTab);
    if (decadeFilter !== 'All') base = base.filter((m) => m.decade === decadeFilter);
    return base.slice(0, 20);
  }, [movies, globalSearch, activeTab, decadeFilter]);

  const movieMap = useMemo(() => new Map(movies.map((m) => [m.id, m])), [movies]);

  return (
    <div className="space-y-9">
      {/* Letterboxd-style Atmospheric Spotlight Hero */}
      <section className="relative overflow-hidden rounded-2xl ch-card p-6 sm:p-8">
        <div
          className="pointer-events-none absolute -top-24 -right-16 h-72 w-72 rounded-full opacity-25 blur-3xl"
          style={{ background: 'radial-gradient(circle, #00E054, transparent 70%)' }}
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full opacity-20 blur-3xl"
          style={{ background: 'radial-gradient(circle, #FF8000, transparent 70%)' }}
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/5 border border-[var(--ch-border)] px-3 py-1 text-[11px] font-semibold text-[var(--ch-text-muted)]">
              <Sparkles className="h-3.5 w-3.5 text-[var(--ch-green)]" />
              <span>Track Kollywood films. Keep your diary. Play daily games.</span>
            </div>

            <h1 className="ch-display text-3xl sm:text-4xl font-extrabold tracking-tight leading-[1.12]">
              The Social Film Diary &amp; Live FDFS Home for Tamil Cinema.
            </h1>

            <p className="text-sm text-[var(--ch-text-muted)] max-w-xl leading-relaxed">
              Log classics from <span className="text-[var(--ch-text)] font-semibold">Nayakan</span> to{' '}
              <span className="text-[var(--ch-text)] font-semibold">Maharaja</span> &amp;{' '}
              <span className="text-[var(--ch-text)] font-semibold">Jana Nayagan</span>, curate lists with friends, play NYT-style Kollywood Connections, and join spoiler-shielded FDFS threads.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => openLogModal()}
                className="inline-flex items-center gap-2 rounded-lg bg-[var(--ch-green)] text-black px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider hover:opacity-90 transition"
              >
                <Plus className="h-4 w-4 stroke-[2.5]" />
                Log a Film
              </button>
              <Link
                href="/arcade"
                className="inline-flex items-center gap-2 rounded-lg ch-elevated px-4 py-2.5 text-xs font-bold hover:border-amber-400/50 transition"
              >
                <Gamepad2 className="h-4 w-4 text-[var(--ch-gold)]" />
                Play Connections &amp; Cine-dle
              </Link>
              <Link
                href="/diary"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ch-text-muted)] hover:text-[var(--ch-text)] underline underline-offset-4"
              >
                View My Diary →
              </Link>
            </div>
          </div>

          {/* Right FDFS Live Strip */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            {liveMovies.slice(0, 2).map((movie) => {
              const forecast = forecasts[movie.id];
              return (
                <Link
                  key={movie.id}
                  href={`/movies/${movie.id}`}
                  className="group rounded-xl ch-elevated p-2.5 space-y-2 hover:border-red-500/45 transition"
                >
                  <div className="relative">
                    <PosterArt movie={movie} />
                    <span className="absolute top-2 right-2 inline-flex items-center gap-1 rounded bg-red-600 px-1.5 py-0.5 text-[9px] font-bold text-white uppercase">
                      <span className="h-1.5 w-1.5 rounded-full bg-white animate-live-dot" />
                      FDFS
                    </span>
                  </div>
                  <div className="px-0.5">
                    <p className="text-xs font-bold truncate group-hover:text-[var(--ch-green)] transition">
                      {movie.title}
                    </p>
                    <div className="flex items-center justify-between text-[10px] text-[var(--ch-text-muted)] mt-0.5">
                      <span>{forecast?.verdict ?? 'Forecast'}</span>
                      <span className="text-[var(--ch-gold)] font-semibold">★ {movie.avgRating.toFixed(1)}</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Browse & Filter Bar */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[var(--ch-border)] pb-3">
          <div>
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-[var(--ch-text-muted)]">
              Popular &amp; Essential Tamil Cinema ({filteredMovies.length})
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Release category tabs */}
            <div className="flex flex-wrap gap-1">
              {(
                [
                  { id: 'all', label: 'All Films' },
                  { id: 'now_releasing', label: 'FDFS Live' },
                  { id: 'upcoming', label: 'Upcoming' },
                  { id: 'pongal_calendar', label: 'Pongal' },
                  { id: 'catalog', label: 'Classics & Gems' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1 rounded-md text-xs font-semibold transition ${
                    activeTab === tab.id
                      ? 'bg-[var(--ch-green)] text-black font-bold'
                      : 'ch-elevated text-[var(--ch-text-muted)] hover:text-[var(--ch-text)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <select
              value={decadeFilter}
              onChange={(e) => setDecadeFilter(e.target.value)}
              aria-label="Filter by decade"
              className="rounded-md ch-elevated px-2.5 py-1 text-xs font-semibold"
            >
              <option value="All">All Eras</option>
              <option value="2020s">2020s</option>
              <option value="2010s">2010s</option>
              <option value="2000s">2000s</option>
              <option value="1990s">1990s</option>
              <option value="1980s">1980s</option>
            </select>

            <div className="flex md:hidden items-center rounded-md ch-elevated px-2.5 py-1">
              <Search className="h-3.5 w-3.5 text-[var(--ch-text-muted)] mr-1.5" />
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search…"
                className="bg-transparent text-xs outline-none w-28"
              />
            </div>
          </div>
        </div>

        {/* Letterboxd 5-Column Poster Wall */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="aspect-[2/3] rounded-lg ch-card animate-pulse" />
            ))}
          </div>
        ) : filteredMovies.length === 0 ? (
          <div className="ch-card rounded-xl p-8 text-center text-sm text-[var(--ch-text-muted)]">
            No films matched &ldquo;{globalSearch}&rdquo;. Try clearing search or era filter.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {filteredMovies.map((movie) => {
              const isWatched = watchedMovieIds.includes(movie.id);
              const inWatchlist = watchlistIds.includes(movie.id);
              return (
                <div key={movie.id} className="group space-y-2">
                  <div className="relative">
                    <Link href={`/movies/${movie.id}`} className="block">
                      <PosterArt movie={movie} />
                    </Link>

                    {/* Letterboxd-style Hover Quick-Action Bar */}
                    <div className="absolute inset-x-2 bottom-2 z-20 flex items-center justify-between gap-1 rounded-lg bg-black/85 backdrop-blur-md px-2 py-1.5 opacity-95 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity border border-white/15">
                      <button
                        type="button"
                        onClick={() => void toggleWatched(movie.id)}
                        title={isWatched ? 'Watched (Spoilers Unlocked)' : 'Mark Watched'}
                        aria-label={`Mark ${movie.title} watched`}
                        className={`p-1 rounded transition ${
                          isWatched ? 'text-[var(--ch-green)]' : 'text-zinc-300 hover:text-white'
                        }`}
                      >
                        {isWatched ? <Check className="h-3.5 w-3.5 stroke-[2.5]" /> : <Eye className="h-3.5 w-3.5" />}
                      </button>

                      <button
                        type="button"
                        onClick={() => openLogModal(movie.id)}
                        title="Log & Rate Film"
                        aria-label={`Log ${movie.title}`}
                        className="px-2 py-0.5 rounded bg-[var(--ch-green)] text-black text-[10px] font-extrabold uppercase tracking-wide"
                      >
                        + Log
                      </button>

                      <button
                        type="button"
                        onClick={() => void toggleWatchlist(movie.id)}
                        title={inWatchlist ? 'In Watchlist' : 'Add to Watchlist'}
                        aria-label={`Watchlist ${movie.title}`}
                        className={`p-1 rounded transition ${
                          inWatchlist ? 'text-[#40BCF4]' : 'text-zinc-300 hover:text-white'
                        }`}
                      >
                        <Clock className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="px-0.5 space-y-0.5">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/movies/${movie.id}`}
                        className="text-xs font-bold leading-snug hover:text-[var(--ch-green)] transition line-clamp-1"
                      >
                        {movie.title}
                      </Link>
                      <span className="text-[11px] font-semibold text-[var(--ch-gold)] shrink-0 inline-flex items-center gap-0.5">
                        <Star className="h-2.5 w-2.5 fill-current" />
                        {movie.avgRating.toFixed(1)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-[var(--ch-text-muted)]">
                      <span className="truncate">{movie.directorName}</span>
                      <span>{movie.year}</span>
                    </div>
                    {movie.category === 'upcoming' || movie.category === 'pongal_calendar' ? (
                      <CountdownTimer releaseDate={movie.releaseDate} isLiveFdfs={movie.isLiveFdfs} />
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Featured Lists (4-Poster Collages) + Recent Friends Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
        {/* Popular Tamil Lists */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between border-b border-[var(--ch-border)] pb-2">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-[var(--ch-text-muted)] inline-flex items-center gap-2">
              <ListVideo className="h-4 w-4 text-[var(--ch-orange)]" />
              Curated Kollywood Lists
            </h2>
            <Link href="/diary" className="text-xs font-semibold text-[var(--ch-green)] hover:underline">
              Create List →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {lists.map((list) => {
              const collageMovies = list.items
                .slice(0, 4)
                .map((i) => movieMap.get(i.movieId))
                .filter((m): m is Movie => Boolean(m));
              return (
                <Link
                  key={list.id}
                  href={`/movies/${collageMovies[0]?.id ?? 'vikram'}`}
                  className="ch-card rounded-xl p-3.5 space-y-3 hover:border-emerald-500/45 transition group"
                >
                  <div className="grid grid-cols-4 gap-1.5">
                    {collageMovies.map((m) => (
                      <PosterArt key={m.id} movie={m} clean />
                    ))}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold group-hover:text-[var(--ch-green)] transition line-clamp-1">
                      {list.title}
                    </h3>
                    <p className="text-xs text-[var(--ch-text-muted)] line-clamp-2 mt-0.5">
                      {list.description}
                    </p>
                    <div className="flex items-center justify-between text-[11px] text-[var(--ch-text-muted)] mt-2">
                      <span>{list.ownerName}</span>
                      <span>♥ {list.likesCount} · {list.items.length} films</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Friends Activity & Safety Snapshot */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between border-b border-[var(--ch-border)] pb-2">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-[var(--ch-text-muted)] inline-flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-[var(--ch-blue)]" />
              Recent Friends Activity
            </h2>
            <Link href="/predictions" className="text-xs font-semibold text-[var(--ch-gold)] hover:underline">
              Verdicts →
            </Link>
          </div>

          <div className="ch-card rounded-xl divide-y divide-[var(--ch-border)]">
            {activity.map((item) => {
              const linkedMovie = item.movieId ? movieMap.get(item.movieId) : undefined;
              return (
                <div key={item.id} className="p-3 flex items-start justify-between gap-3 text-xs">
                  <div className="space-y-0.5 min-w-0">
                    <p className="font-semibold">
                      <span className="text-[var(--ch-green)]">{item.actorName}</span>{' '}
                      <span className="text-[var(--ch-text-muted)] font-normal">{item.summary}</span>
                    </p>
                    {linkedMovie && item.movieId && (
                      <Link
                        href={`/movies/${item.movieId}`}
                        className="text-[11px] font-bold text-[var(--ch-gold)] hover:underline inline-block"
                      >
                        {linkedMovie.title} →
                      </Link>
                    )}
                  </div>
                  <span className="rounded px-1.5 py-0.5 ch-elevated text-[10px] uppercase shrink-0">
                    {item.type.replace('_', ' ')}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="ch-card rounded-xl p-4 flex items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-xs font-bold inline-flex items-center gap-1.5">
                <Shield className="h-3.5 w-3.5 text-[var(--ch-green)]" />
                Spoiler Shield + Tanglish Guard Active
              </p>
              <p className="text-[11px] text-[var(--ch-text-muted)]">
                Zero plot spoilers until you mark a film watched. Passionate hype welcome, toxic abuse hidden.
              </p>
            </div>
            <Link href="/guidelines" className="px-3 py-1.5 rounded-lg ch-elevated text-[11px] font-bold shrink-0">
              Rules
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
