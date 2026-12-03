'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Bell,
  BookOpen,
  Film,
  Gamepad2,
  Heart,
  LogIn,
  LogOut,
  Moon,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { getIstDateString, type AppLocale } from '@cine-hub/core';
import { SEED_USERS } from '@cine-hub/api';
import { useCineHub } from '@/components/providers/CineHubProvider';

const TOP_NAV_ITEMS = [
  { href: '/', key: 'films', label: 'Films', icon: Film },
  { href: '/diary', key: 'diary', label: 'Diary & Lists', icon: BookOpen },
  { href: '/arcade', key: 'arcade', label: 'Arcade', icon: Gamepad2 },
  { href: '/predictions', key: 'predictions', label: 'Predictions', icon: Trophy },
  { href: '/clubs', key: 'clubs', label: 'Clubs', icon: Users },
] as const;

function TopNavLinks() {
  const pathname = usePathname();

  return (
    <nav className="hidden lg:flex items-center gap-1" aria-label="Primary Navigation">
      {TOP_NAV_ITEMS.map((item) => {
        const active =
          item.href === '/'
            ? pathname === '/' || pathname.startsWith('/movies')
            : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`px-3 py-1.5 rounded-md text-xs font-bold tracking-wider uppercase transition ${
              active
                ? 'text-[var(--ch-text)] bg-white/10'
                : 'text-[var(--ch-text-muted)] hover:text-[var(--ch-text)] hover:bg-white/5'
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function MobileNavLinks() {
  const pathname = usePathname();

  return (
    <div className="grid grid-cols-5 h-16">
      {TOP_NAV_ITEMS.map((item) => {
        const active =
          item.href === '/'
            ? pathname === '/' || pathname.startsWith('/movies')
            : pathname.startsWith(item.href);
        const Icon = item.icon;
        const shortLabel = item.key === 'diary' ? 'Diary' : item.key === 'predictions' ? 'Predict' : item.label;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center justify-center gap-1 text-[10px] font-semibold transition ${
              active ? 'text-[var(--ch-green)]' : 'text-[var(--ch-text-muted)]'
            }`}
          >
            <Icon className="h-4 w-4" />
            <span className="truncate max-w-[64px]">{shortLabel}</span>
          </Link>
        );
      })}
    </div>
  );
}

function QuickLogModal() {
  const {
    repo,
    movies,
    logModalOpen,
    logModalMovieId,
    closeLogModal,
    refreshSession,
  } = useCineHub();

  const [selectedMovieId, setSelectedMovieId] = useState(logModalMovieId ?? movies[0]?.id ?? 'jana-nayagan');
  const [rating, setRating] = useState(4.5);
  const [liked, setLiked] = useState(true);
  const [rewatch, setRewatch] = useState(false);
  const [medium, setMedium] = useState<'theatre' | 'ott'>('theatre');
  const [venue, setVenue] = useState('Sathyam Cinemas, Chennai');
  const [reviewText, setReviewText] = useState('');
  const [containsSpoilers, setContainsSpoilers] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  if (!logModalOpen) return null;

  const activeMovieId =
    logModalMovieId && movies.some((m) => m.id === selectedMovieId)
      ? selectedMovieId
      : logModalMovieId ?? movies[0]?.id ?? 'jana-nayagan';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    const res = await repo.addDiaryEntry({
      movieId: activeMovieId,
      watchedDate: getIstDateString(),
      rating,
      liked,
      rewatch,
      medium,
      theatreOrPlatform: venue.trim() || (medium === 'theatre' ? 'Tamil Theatre' : 'OTT'),
      reviewText: reviewText.trim(),
      containsSpoilers,
    });
    await refreshSession();
    setSubmitting(false);
    setFeedback(`Logged! +${res.xpAwarded} XP added to your diary.`);
    setReviewText('');
    setTimeout(() => {
      setFeedback(null);
      closeLogModal();
    }, 900);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Log a Tamil Film"
    >
      <form
        onSubmit={handleSubmit}
        className="ch-card rounded-2xl max-w-lg w-full p-5 space-y-4 shadow-2xl border border-white/15"
      >
        <div className="flex items-center justify-between border-b border-[var(--ch-border)] pb-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--ch-green)]">
              I Watched…
            </p>
            <h2 className="text-lg font-bold">Log to Your Tamil Cinema Diary</h2>
          </div>
          <button
            type="button"
            onClick={closeLogModal}
            aria-label="Close log dialog"
            className="p-1.5 rounded-lg hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3">
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[var(--ch-text-muted)]">Film</span>
            <select
              value={activeMovieId}
              onChange={(e) => setSelectedMovieId(e.target.value)}
              className="w-full rounded-lg ch-elevated px-3 py-2 text-sm font-medium"
            >
              {movies.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title} ({m.year}) — {m.directorName}
                </option>
              ))}
            </select>
          </label>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[var(--ch-text-muted)]">Half-Star Rating</span>
              <span className="font-bold text-[var(--ch-green)]">{rating.toFixed(1)} ★</span>
            </div>
            <div className="grid grid-cols-5 sm:grid-cols-10 gap-1">
              {[0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5].map((step) => (
                <button
                  key={step}
                  type="button"
                  onClick={() => setRating(step)}
                  className={`py-1.5 rounded text-xs font-bold transition ${
                    rating === step
                      ? 'bg-[var(--ch-green)] text-black'
                      : 'ch-elevated text-[var(--ch-text-muted)] hover:text-[var(--ch-text)]'
                  }`}
                >
                  {step}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setLiked((v) => !v)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border transition ${
                liked
                  ? 'bg-orange-500/20 border-orange-400/50 text-orange-300'
                  : 'ch-elevated text-[var(--ch-text-muted)]'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${liked ? 'fill-current' : ''}`} />
              Like
            </button>
            <button
              type="button"
              onClick={() => setRewatch((v) => !v)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border transition ${
                rewatch
                  ? 'bg-sky-500/20 border-sky-400/50 text-sky-300'
                  : 'ch-elevated text-[var(--ch-text-muted)]'
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              I&apos;ve seen this before
            </button>
            <button
              type="button"
              onClick={() => {
                const next = medium === 'theatre' ? 'ott' : 'theatre';
                setMedium(next);
                setVenue(next === 'theatre' ? 'Rohini Silver Screens, Chennai' : 'Netflix');
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold ch-elevated text-[var(--ch-gold)]"
            >
              {medium === 'theatre' ? '🎟️ Theatre' : '📺 OTT'}
            </button>
          </div>

          <input
            type="text"
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            placeholder={medium === 'theatre' ? 'Theatre & City (e.g. Vettri Chromepet)' : 'OTT platform (e.g. Prime Video)'}
            className="w-full rounded-lg ch-elevated px-3 py-2 text-xs"
          />

          <textarea
            rows={3}
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            placeholder="Add a review (English, தமிழ், or Tanglish — e.g. 'Interval block theatre-la blast!')"
            className="w-full rounded-lg ch-elevated px-3 py-2 text-xs"
          />

          <label className="inline-flex items-center gap-2 text-xs text-[var(--ch-text-muted)] cursor-pointer">
            <input
              type="checkbox"
              checked={containsSpoilers}
              onChange={(e) => setContainsSpoilers(e.target.checked)}
              className="rounded"
            />
            Contains spoilers (auto-protected by Spoiler Shield)
          </label>
        </div>

        {feedback && (
          <p className="rounded-lg bg-[var(--ch-green-soft)] border border-emerald-500/35 px-3 py-2 text-xs font-semibold text-[var(--ch-green)]">
            {feedback}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-2 border-t border-[var(--ch-border)]">
          <button
            type="button"
            onClick={closeLogModal}
            className="px-4 py-2 rounded-lg ch-elevated text-xs font-semibold"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2 rounded-lg bg-[var(--ch-green)] text-black text-xs font-extrabold tracking-wide uppercase hover:opacity-90 disabled:opacity-60"
          >
            {submitting ? 'Saving…' : 'Save Log'}
          </button>
        </div>
      </form>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const {
    user,
    loadingUser,
    locale,
    setLocale,
    t,
    theme,
    toggleTheme,
    notifications,
    markNotificationRead,
    authModalOpen,
    canInstallPwa,
    installPwa,
    setAuthModalOpen,
    openLogModal,
    globalSearch,
    setGlobalSearch,
    signInDemo,
    signOut,
    repo,
  } = useCineHub();

  const [notifOpen, setNotifOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [customHandle, setCustomHandle] = useState('');
  const [customName, setCustomName] = useState('');
  const [customCity, setCustomCity] = useState('Chennai');

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleQuickCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customHandle.trim()) return;
    await signInDemo(customHandle.trim(), customName.trim() || customHandle.trim(), customCity);
    setCustomHandle('');
    setCustomName('');
  };

  return (
    <div className="min-h-screen flex flex-col pb-20 lg:pb-0">
      {/* Letterboxd-style Sticky Top Header */}
      <header className="sticky top-0 z-30 backdrop-blur-xl bg-[var(--ch-bg)]/92 border-b border-[var(--ch-border)]">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-5">
            <Link href="/" className="flex items-center gap-2.5 group shrink-0">
              {/* Letterboxd-inspired 3-dot cinema emblem */}
              <div className="flex items-center gap-0.5" aria-hidden="true">
                <span className="h-3 w-3 rounded-full bg-[#FF8000]" />
                <span className="h-3 w-3 rounded-full bg-[#00E054]" />
                <span className="h-3 w-3 rounded-full bg-[#40BCF4]" />
              </div>
              <span className="ch-display text-lg font-extrabold tracking-tight text-[var(--ch-text)]">
                {t.appName}
              </span>
            </Link>

            <Suspense fallback={<div className="hidden lg:block w-72" />}>
              <TopNavLinks />
            </Suspense>
          </div>

          <div className="flex items-center gap-2">
            {/* Inline Search */}
            <div className="hidden md:flex items-center rounded-full ch-elevated px-3 py-1.5 w-48 lg:w-56">
              <Search className="h-3.5 w-3.5 text-[var(--ch-text-muted)] mr-2 shrink-0" />
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => {
                  setGlobalSearch(e.target.value);
                  if (typeof window !== 'undefined' && window.location.pathname !== '/') {
                    router.push('/');
                  }
                }}
                placeholder="Search Tamil films…"
                className="bg-transparent text-xs outline-none w-full placeholder:text-[var(--ch-text-muted)]"
                aria-label="Search Tamil films"
              />
            </div>

            {/* + LOG Green CTA */}
            <button
              type="button"
              onClick={() => openLogModal()}
              className="inline-flex items-center gap-1 rounded-md bg-[var(--ch-green)] text-black px-3 py-1.5 text-xs font-extrabold tracking-wide uppercase hover:opacity-90 transition shrink-0"
            >
              <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>Log</span>
            </button>

            {canInstallPwa && (
              <button
                type="button"
                onClick={() => void installPwa()}
                className="hidden sm:inline-flex px-2.5 py-1.5 rounded-md ch-elevated text-[11px] font-bold text-[var(--ch-gold)]"
              >
                Install
              </button>
            )}

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setMenuOpen(false);
                }}
                aria-label="Notifications"
                className="p-2 rounded-lg ch-elevated text-[var(--ch-text-muted)] hover:text-[var(--ch-text)] relative"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-red-600 text-[10px] font-bold text-white flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 sm:w-80 rounded-xl ch-card shadow-2xl p-3 space-y-2 z-50">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>Alerts &amp; Milestones</span>
                    <button type="button" onClick={() => setNotifOpen(false)} className="text-[var(--ch-text-muted)]">
                      Close
                    </button>
                  </div>
                  {notifications.length === 0 ? (
                    <p className="text-xs text-[var(--ch-text-muted)] py-2">All caught up!</p>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`rounded-lg border p-2.5 text-xs space-y-1.5 ${
                          n.read ? 'border-[var(--ch-border)] opacity-70' : 'border-emerald-500/40 bg-emerald-500/10'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => void markNotificationRead(n.id)}
                          className="w-full text-left"
                        >
                          <p className="font-semibold">{n.title}</p>
                          <p className="text-[var(--ch-text-muted)] mt-0.5">{n.body}</p>
                        </button>
                        {n.type === 'streak' && (
                          <Link
                            href="/arcade"
                            onClick={() => setNotifOpen(false)}
                            className="inline-block text-[11px] font-bold text-[var(--ch-green)] underline"
                          >
                            Play Daily Arcade →
                          </Link>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* User & Settings Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen((o) => !o);
                  setNotifOpen(false);
                }}
                className="px-2.5 py-1.5 rounded-lg ch-elevated text-xs font-semibold flex items-center gap-2 hover:border-emerald-500/40 transition"
              >
                <span
                  className="h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-extrabold text-black"
                  style={{ backgroundColor: user?.avatarColor ?? '#00E054' }}
                >
                  {loadingUser ? '…' : user ? user.displayName.slice(0, 1).toUpperCase() : '?'}
                </span>
                <span className="hidden sm:inline max-w-[100px] truncate">
                  {loadingUser ? '…' : user ? `@${user.handle}` : 'Sign In'}
                </span>
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-xl ch-card shadow-2xl p-3 space-y-3 z-50 text-xs">
                  {user ? (
                    <div className="border-b border-[var(--ch-border)] pb-2.5 space-y-1">
                      <p className="font-bold text-sm">{user.displayName}</p>
                      <p className="text-[var(--ch-text-muted)]">
                        @{user.handle} · Lv.{user.level} · 🔥 {user.streakDays}d · {user.xp} XP
                      </p>
                    </div>
                  ) : null}

                  <div className="space-y-1">
                    <Link
                      href="/diary"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-white/5 font-medium"
                    >
                      <BookOpen className="h-3.5 w-3.5 text-[var(--ch-green)]" />
                      Profile, Diary &amp; Favorite 4
                    </Link>
                    <Link
                      href="/guidelines"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-white/5 font-medium"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[var(--ch-gold)]" />
                      Community &amp; Spoiler Rules
                    </Link>
                    <Link
                      href="/admin"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-white/5 font-medium"
                    >
                      <span className="inline-flex items-center gap-2">
                        <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />
                        Mod &amp; Quiz Desk
                      </span>
                      <span className="rounded bg-white/10 px-1.5 py-0.5 text-[9px] uppercase">
                        {user?.role === 'moderator' ? 'Mod' : 'Demo Admin'}
                      </span>
                    </Link>
                  </div>

                  {/* Language & Theme Controls */}
                  <div className="border-t border-[var(--ch-border)] pt-2.5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[var(--ch-text-muted)]">Language</span>
                      <div className="inline-flex rounded-md ch-elevated p-0.5 text-[10px]">
                        {(['en', 'ta', 'tanglish'] as AppLocale[]).map((loc) => (
                          <button
                            key={loc}
                            type="button"
                            onClick={() => setLocale(loc)}
                            className={`px-1.5 py-0.5 rounded font-semibold ${
                              locale === loc ? 'bg-[var(--ch-green)] text-black' : 'text-[var(--ch-text-muted)]'
                            }`}
                          >
                            {loc === 'en' ? 'EN' : loc === 'ta' ? 'தமிழ்' : 'Tanglish'}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={toggleTheme}
                      className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg ch-elevated"
                    >
                      <span>Theme ({theme === 'dark' ? 'Obsidian Dark' : 'Matinee Light'})</span>
                      {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                    </button>
                  </div>

                  <div className="border-t border-[var(--ch-border)] pt-2 flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setAuthModalOpen(true);
                      }}
                      className="flex-1 py-1.5 rounded-lg ch-elevated font-semibold"
                    >
                      Switch Account
                    </button>
                    {user ? (
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          void signOut();
                        }}
                        aria-label="Sign out"
                        className="px-2.5 py-1.5 rounded-lg ch-elevated text-red-400"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          setAuthModalOpen(true);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[var(--ch-green)] text-black font-bold inline-flex items-center gap-1"
                      >
                        <LogIn className="h-3.5 w-3.5" />
                        Sign In
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
        <Suspense fallback={<div className="h-64 rounded-2xl ch-card animate-pulse" />}>
          {children}
        </Suspense>
      </main>

      <footer className="border-t border-[var(--ch-border)] py-6 text-center text-xs text-[var(--ch-text-muted)]">
        Cine Hub · Kollywood Film Diary, Daily Games &amp; FDFS Companion · Mode: {repo.mode} · Powered by TMDB-ready metadata &amp; Tanglish Safety Engine
      </footer>

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 ch-card border-t backdrop-blur-lg">
        <Suspense fallback={<div className="h-16" />}>
          <MobileNavLinks />
        </Suspense>
      </nav>

      {/* Global Quick Log Modal */}
      <QuickLogModal />

      {/* Auth / Demo Switcher Modal */}
      {authModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Fan Account Switcher"
        >
          <div className="ch-card rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold">Switch or Create Fan Account</h2>
                <p className="text-xs text-[var(--ch-text-muted)]">
                  Explore as a regular fan or switch to Moderator (@priya_bgm) for admin testing.
                </p>
              </div>
              <button type="button" onClick={() => setAuthModalOpen(false)} aria-label="Close" className="p-1.5 rounded-lg hover:bg-white/10">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
              {SEED_USERS.slice(0, 6).map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => void signInDemo(u.id)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-left text-xs transition ${
                    user?.id === u.id
                      ? 'border-emerald-500/60 bg-emerald-500/10'
                      : 'border-[var(--ch-border)] hover:bg-white/5'
                  }`}
                >
                  <div>
                    <p className="font-semibold">
                      {u.displayName} {u.role === 'moderator' ? '· 🛡️ Moderator' : ''}
                    </p>
                    <p className="text-[var(--ch-text-muted)]">
                      @{u.handle} · Lv.{u.level} {u.levelTitle} · {u.city}
                    </p>
                  </div>
                  {user?.id === u.id && <span className="text-[10px] font-bold text-[var(--ch-green)]">ACTIVE</span>}
                </button>
              ))}
            </div>
            <form onSubmit={handleQuickCreate} className="space-y-2.5 pt-3 border-t border-[var(--ch-border)]">
              <p className="text-xs font-semibold">Or join as a fresh fan</p>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={customHandle}
                  onChange={(e) => setCustomHandle(e.target.value)}
                  placeholder="handle (e.g. madurai_fan)"
                  className="rounded-lg ch-elevated px-3 py-2 text-xs"
                  required
                />
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="Display name"
                  className="rounded-lg ch-elevated px-3 py-2 text-xs"
                />
              </div>
              <div className="flex gap-2">
                <select value={customCity} onChange={(e) => setCustomCity(e.target.value)} className="rounded-lg ch-elevated px-3 py-2 text-xs flex-1">
                  <option value="Chennai">Chennai</option>
                  <option value="Madurai">Madurai</option>
                  <option value="Coimbatore">Coimbatore</option>
                  <option value="Trichy">Trichy</option>
                </select>
                <button type="submit" className="px-4 py-2 rounded-lg bg-[var(--ch-green)] text-black text-xs font-bold">
                  Create &amp; Sign In
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
