'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Award,
  BookOpen,
  Clock,
  Film,
  Heart,
  ListVideo,
  Plus,
  RotateCcw,
  Shield,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import {
  computeCineWrapped,
  type DiaryEntry,
  type Movie,
  type MovieList,
} from '@cine-hub/core';
import { useCineHub } from '@/components/providers/CineHubProvider';
import { PosterArt } from '@/components/movies/PosterArt';

type DiaryTab = 'diary' | 'watchlist' | 'lists' | 'wrapped';

export default function DiaryPage() {
  const {
    repo,
    user,
    movies,
    watchlistIds,
    toggleWatchlist,
    openLogModal,
    setAuthModalOpen,
    refreshSession,
  } = useCineHub();

  const [tab, setTab] = useState<DiaryTab>('diary');
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [lists, setLists] = useState<MovieList[]>([]);
  const [loading, setLoading] = useState(true);

  // Create List Modal state
  const [createListOpen, setCreateListOpen] = useState(false);
  const [listTitle, setListTitle] = useState('');
  const [listDesc, setListDesc] = useState('');
  const [selectedListMovieIds, setSelectedListMovieIds] = useState<string[]>([
    'vikram',
    'kaithi',
    'thalapathi',
    'maharaja',
  ]);

  const loadDiaryData = useCallback(async () => {
    const [diaryList, movieLists] = await Promise.all([
      repo.listDiaryEntries({ userId: user?.id ?? 'user-karthik' }),
      repo.listMovieLists(),
    ]);
    setEntries(diaryList);
    setLists(movieLists);
    setLoading(false);
  }, [repo, user?.id]);

  useEffect(() => {
    let active = true;
    async function init() {
      const [diaryList, movieLists] = await Promise.all([
        repo.listDiaryEntries({ userId: user?.id ?? 'user-karthik' }),
        repo.listMovieLists(),
      ]);
      if (!active) return;
      setEntries(diaryList);
      setLists(movieLists);
      setLoading(false);
    }
    void init();
    return () => {
      active = false;
    };
  }, [repo, user?.id]);

  const movieMap = useMemo(() => new Map(movies.map((m) => [m.id, m])), [movies]);

  const favFourMovies = useMemo(() => {
    const ids = user?.favoriteFourMovieIds?.length
      ? user.favoriteFourMovieIds
      : ['vikram', 'thalapathi', '96', 'vada-chennai'];
    return ids
      .slice(0, 4)
      .map((id) => movieMap.get(id))
      .filter((m): m is Movie => Boolean(m));
  }, [user, movieMap]);

  const watchlistMovies = useMemo(
    () =>
      watchlistIds
        .map((id) => movieMap.get(id))
        .filter((m): m is Movie => Boolean(m)),
    [watchlistIds, movieMap]
  );

  const wrapped = useMemo(() => {
    if (!user) return null;
    return computeCineWrapped({
      user,
      diaryEntries: entries,
      movies,
      year: 2026,
    });
  }, [user, entries, movies]);

  const handleCreateList = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!listTitle.trim() || selectedListMovieIds.length === 0) return;
    await repo.createMovieList({
      title: listTitle.trim(),
      description: listDesc.trim() || 'Curated Kollywood watchlist.',
      ranked: true,
      movieIds: selectedListMovieIds,
    });
    setListTitle('');
    setListDesc('');
    setCreateListOpen(false);
    await loadDiaryData();
    await refreshSession();
  };

  return (
    <div className="space-y-8">
      {/* Letterboxd-style Profile Banner + Favorite 4 */}
      <section className="ch-card rounded-2xl p-5 sm:p-7 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--ch-border)] pb-5">
          <div className="flex items-center gap-4">
            <div
              className="h-16 w-16 rounded-full flex items-center justify-center text-xl font-extrabold text-black shrink-0 ring-2 ring-white/20"
              style={{ backgroundColor: user?.avatarColor ?? '#00E054' }}
            >
              {user ? user.displayName.slice(0, 2).toUpperCase() : 'CH'}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="ch-display text-2xl font-extrabold">
                  {user?.displayName ?? 'Guest Cinephile'}
                </h1>
                {user && (
                  <span className="rounded-full bg-[var(--ch-green-soft)] border border-emerald-500/40 px-2.5 py-0.5 text-[11px] font-bold text-[var(--ch-green)]">
                    Lv.{user.level} · {user.levelTitle}
                  </span>
                )}
              </div>
              <p className="text-xs text-[var(--ch-text-muted)] mt-1">
                {user
                  ? `@${user.handle} · ${user.city} · ${user.bio}`
                  : 'Sign in to track your Tamil cinema diary, lists, and Cine Wrapped.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-center shrink-0">
            <div className="px-3 py-1.5 ch-elevated rounded-lg">
              <p className="text-lg font-extrabold">{entries.length}</p>
              <p className="text-[10px] uppercase tracking-wider text-[var(--ch-text-muted)]">Films</p>
            </div>
            <div className="px-3 py-1.5 ch-elevated rounded-lg">
              <p className="text-lg font-extrabold text-[var(--ch-green)]">{watchlistMovies.length}</p>
              <p className="text-[10px] uppercase tracking-wider text-[var(--ch-text-muted)]">Watchlist</p>
            </div>
            <div className="px-3 py-1.5 ch-elevated rounded-lg">
              <p className="text-lg font-extrabold text-[var(--ch-gold)]">{user?.streakDays ?? 0}d</p>
              <p className="text-[10px] uppercase tracking-wider text-[var(--ch-text-muted)]">Streak</p>
            </div>
          </div>
        </div>

        {/* Favorite Four Showcase */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[var(--ch-text-muted)]">
              Favorite Films
            </h2>
            {!user ? (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="text-xs font-bold text-[var(--ch-green)] underline"
              >
                Sign In to Customize
              </button>
            ) : (
              <button
                type="button"
                onClick={() => openLogModal()}
                className="inline-flex items-center gap-1 rounded-md bg-[var(--ch-green)] text-black px-3 py-1 text-xs font-extrabold uppercase"
              >
                <Plus className="h-3.5 w-3.5" /> Log Film
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            {favFourMovies.map((movie) => (
              <Link key={movie.id} href={`/movies/${movie.id}`} className="group space-y-1.5">
                <PosterArt movie={movie} />
                <p className="text-xs font-bold truncate group-hover:text-[var(--ch-green)] transition">
                  {movie.title} <span className="text-[var(--ch-text-muted)] font-normal">({movie.year})</span>
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--ch-border)] pb-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'diary', label: `Diary (${entries.length})`, icon: BookOpen },
              { id: 'watchlist', label: `Watchlist (${watchlistMovies.length})`, icon: Clock },
              { id: 'lists', label: `Lists (${lists.length})`, icon: ListVideo },
              { id: 'wrapped', label: '2026 Cine Wrapped', icon: Sparkles },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition ${
                  tab === t.id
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

        {tab === 'lists' && (
          <button
            type="button"
            onClick={() => (user ? setCreateListOpen(true) : setAuthModalOpen(true))}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--ch-orange)] text-black text-xs font-extrabold uppercase"
          >
            <Plus className="h-3.5 w-3.5" /> Create List
          </button>
        )}
      </div>

      {/* Tab Content */}
      {loading ? (
        <div className="h-48 rounded-2xl ch-card animate-pulse" />
      ) : tab === 'diary' ? (
        <div className="ch-card rounded-2xl divide-y divide-[var(--ch-border)]">
          {entries.length === 0 ? (
            <div className="p-8 text-center text-sm text-[var(--ch-text-muted)] space-y-2">
              <p>No films logged yet in your diary.</p>
              <button
                type="button"
                onClick={() => openLogModal()}
                className="px-4 py-2 rounded-lg bg-[var(--ch-green)] text-black text-xs font-bold"
              >
                Log Your First Tamil Film
              </button>
            </div>
          ) : (
            entries.slice(0, 30).map((entry) => {
              const movie = movieMap.get(entry.movieId);
              if (!movie) return null;
              return (
                <div key={entry.id} className="p-4 flex items-center gap-4">
                  <div className="w-16 text-center shrink-0 rounded-lg ch-elevated py-1.5 px-1">
                    <span className="block text-[10px] uppercase font-bold text-[var(--ch-text-muted)]">
                      {entry.watchedDate.slice(5, 7)}/{entry.watchedDate.slice(2, 4)}
                    </span>
                    <span className="block text-sm font-extrabold">{entry.watchedDate.slice(8, 10)}</span>
                  </div>

                  <Link href={`/movies/${movie.id}`} className="shrink-0">
                    <PosterArt movie={movie} compact />
                  </Link>

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/movies/${movie.id}`}
                        className="font-bold text-sm hover:text-[var(--ch-green)] transition"
                      >
                        {movie.title}
                      </Link>
                      <span className="text-xs text-[var(--ch-text-muted)]">{movie.year}</span>
                      <span className="rounded px-1.5 py-0.5 ch-elevated text-[10px] font-semibold">
                        {entry.medium === 'theatre' ? `🎟️ ${entry.theatreOrPlatform}` : `📺 ${entry.theatreOrPlatform}`}
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 text-xs">
                      <span className="font-bold text-[var(--ch-green)] inline-flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 fill-current" />
                        {(entry.rating ?? 0).toFixed(1)}
                      </span>
                      {entry.liked && (
                        <Heart className="h-3.5 w-3.5 text-[#FF8000] fill-current" aria-label="Liked" />
                      )}
                      {entry.rewatch && (
                        <RotateCcw className="h-3.5 w-3.5 text-[#40BCF4]" aria-label="Rewatch" />
                      )}
                      {entry.containsSpoilers && (
                        <span className="inline-flex items-center gap-1 text-[10px] text-amber-300">
                          <Shield className="h-3 w-3" /> Spoilers
                        </span>
                      )}
                    </div>

                    {entry.reviewText && (
                      <p className="text-xs text-[var(--ch-text-muted)] line-clamp-2">{entry.reviewText}</p>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : tab === 'watchlist' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {watchlistMovies.length === 0 ? (
            <div className="col-span-full ch-card rounded-2xl p-8 text-center text-sm text-[var(--ch-text-muted)]">
              Your watchlist is empty. Hover any film poster on Discover to add it!
            </div>
          ) : (
            watchlistMovies.map((movie) => (
              <div key={movie.id} className="space-y-2">
                <Link href={`/movies/${movie.id}`}>
                  <PosterArt movie={movie} />
                </Link>
                <div className="flex items-center justify-between gap-1 text-xs">
                  <Link href={`/movies/${movie.id}`} className="font-bold truncate">
                    {movie.title}
                  </Link>
                  <button
                    type="button"
                    onClick={() => void toggleWatchlist(movie.id)}
                    className="text-[10px] text-[var(--ch-text-muted)] hover:text-red-400"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      ) : tab === 'lists' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {lists.map((list) => {
            const collage = list.items
              .slice(0, 4)
              .map((i) => movieMap.get(i.movieId))
              .filter((m): m is Movie => Boolean(m));
            return (
              <div key={list.id} className="ch-card rounded-2xl p-4 space-y-3">
                <div className="grid grid-cols-4 gap-2">
                  {collage.map((m) => (
                    <Link key={m.id} href={`/movies/${m.id}`}>
                      <PosterArt movie={m} clean />
                    </Link>
                  ))}
                </div>
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-base">{list.title}</h3>
                    <span className="text-[11px] text-[var(--ch-text-muted)]">♥ {list.likesCount}</span>
                  </div>
                  <p className="text-xs text-[var(--ch-text-muted)] mt-1">{list.description}</p>
                  <p className="text-[11px] text-[var(--ch-green)] mt-2 font-semibold">
                    By {list.ownerName} · {list.items.length} Tamil films
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        wrapped && (
          <div className="ch-card rounded-2xl p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--ch-gold)]">
                  2026 Cine Wrapped
                </p>
                <h2 className="ch-display text-2xl font-extrabold mt-0.5">{wrapped.personaTitle}</h2>
              </div>
              <Award className="h-8 w-8 text-[var(--ch-gold)]" />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="ch-elevated rounded-xl p-3">
                <p className="text-[11px] text-[var(--ch-text-muted)]">Logged Films</p>
                <p className="text-xl font-extrabold mt-0.5">{wrapped.totalWatched}</p>
              </div>
              <div className="ch-elevated rounded-xl p-3">
                <p className="text-[11px] text-[var(--ch-text-muted)]">Hours Watched</p>
                <p className="text-xl font-extrabold text-[var(--ch-green)] mt-0.5">{wrapped.hoursWatched} hrs</p>
              </div>
              <div className="ch-elevated rounded-xl p-3">
                <p className="text-[11px] text-[var(--ch-text-muted)]">Top Director</p>
                <p className="text-sm font-bold text-[var(--ch-gold)] mt-1 truncate">{wrapped.topDirector}</p>
              </div>
              <div className="ch-elevated rounded-xl p-3">
                <p className="text-[11px] text-[var(--ch-text-muted)]">Top Composer</p>
                <p className="text-sm font-bold mt-1 truncate">{wrapped.topMusicDirector}</p>
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--ch-text-muted)]">
                Taste Fingerprint
              </p>
              {wrapped.tasteFingerprint.map((axis) => (
                <div key={axis.axis} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>{axis.axis}</span>
                    <span className="font-bold text-[var(--ch-green)]">{axis.score}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#00E054] to-[#F5B942]"
                      style={{ width: `${axis.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      )}

      {/* Create List Modal */}
      {createListOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Create Movie List"
        >
          <form onSubmit={handleCreateList} className="ch-card rounded-2xl max-w-lg w-full p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold flex items-center gap-2">
                <Film className="h-4 w-4 text-[var(--ch-orange)]" />
                Create a Curated Kollywood List
              </h2>
              <button type="button" onClick={() => setCreateListOpen(false)} className="p-1">
                <X className="h-4 w-4" />
              </button>
            </div>
            <input
              type="text"
              value={listTitle}
              onChange={(e) => setListTitle(e.target.value)}
              placeholder="List Title (e.g. Best Interval Blocks Since 2015)"
              className="w-full rounded-lg ch-elevated px-3 py-2 text-xs"
              required
            />
            <textarea
              rows={2}
              value={listDesc}
              onChange={(e) => setListDesc(e.target.value)}
              placeholder="Short description of your curation theme…"
              className="w-full rounded-lg ch-elevated px-3 py-2 text-xs"
            />
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[var(--ch-text-muted)]">
                Pick Films ({selectedListMovieIds.length} selected)
              </p>
              <div className="max-h-44 overflow-y-auto grid grid-cols-2 gap-1.5 pr-1">
                {movies.slice(0, 24).map((m) => {
                  const chosen = selectedListMovieIds.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() =>
                        setSelectedListMovieIds((prev) =>
                          prev.includes(m.id) ? prev.filter((x) => x !== m.id) : [...prev, m.id]
                        )
                      }
                      className={`text-left px-2.5 py-1.5 rounded-lg text-xs border transition truncate ${
                        chosen
                          ? 'border-emerald-500/60 bg-emerald-500/15 text-[var(--ch-green)] font-semibold'
                          : 'border-[var(--ch-border)] text-[var(--ch-text-muted)]'
                      }`}
                    >
                      {chosen ? '✓ ' : '+ '}
                      {m.title}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setCreateListOpen(false)} className="px-4 py-2 rounded-lg ch-elevated text-xs">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-[var(--ch-green)] text-black text-xs font-extrabold uppercase">
                Publish List
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
