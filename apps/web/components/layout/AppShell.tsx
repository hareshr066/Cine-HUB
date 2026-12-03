'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Bell,
  Film,
  Flame,
  Gamepad2,
  LogIn,
  LogOut,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import type { AppLocale } from '@cine-hub/core';
import { SEED_USERS } from '@cine-hub/api';
import { useCineHub } from '@/components/providers/CineHubProvider';

const FAN_NAV_ITEMS = [
  { href: '/', key: 'discover', fallback: 'Discover', icon: Film },
  { href: '/arcade', key: 'arcade', fallback: 'Arcade & Quiz', icon: Gamepad2 },
  { href: '/predictions', key: 'predictions', fallback: 'Predictions', icon: Trophy },
  { href: '/clubs', key: 'clubs', fallback: 'Fan Clubs', icon: Users },
  { href: '/guidelines', key: 'guidelines', fallback: 'Safety', icon: Sparkles },
] as const;

function SidebarNavLinks() {
  const pathname = usePathname();
  const { t } = useCineHub();

  return (
    <nav className="flex-1 p-3 space-y-1">
      {FAN_NAV_ITEMS.map((item) => {
        const active =
          item.href === '/'
            ? pathname === '/' || pathname.startsWith('/movies')
            : pathname.startsWith(item.href);
        const Icon = item.icon;
        const label =
          item.key === 'discover'
            ? t.tabs.discover
            : item.key === 'arcade'
              ? 'Arcade & Quiz'
              : item.fallback;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
              active
                ? 'bg-[var(--ch-gold-soft)] text-[var(--ch-gold)] border border-amber-500/35 shadow-sm'
                : 'text-[var(--ch-text-muted)] hover:text-[var(--ch-text)] hover:bg-white/5'
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function MobileNavLinks() {
  const pathname = usePathname();
  const { t } = useCineHub();

  return (
    <div className="grid grid-cols-5 h-16">
      {FAN_NAV_ITEMS.map((item) => {
        const active =
          item.href === '/'
            ? pathname === '/' || pathname.startsWith('/movies')
            : pathname.startsWith(item.href);
        const Icon = item.icon;
        const label = item.key === 'discover' ? t.tabs.discover : item.key === 'arcade' ? 'Arcade' : item.fallback;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition ${
              active ? 'text-[var(--ch-gold)]' : 'text-[var(--ch-text-muted)]'
            }`}
          >
            <Icon className="h-4 w-4" />
            <span className="truncate max-w-[64px]">{label}</span>
          </Link>
        );
      })}
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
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
    signInDemo,
    signOut,
    repo,
  } = useCineHub();

  const [notifOpen, setNotifOpen] = useState(false);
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
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside
        aria-label="Primary Navigation"
        className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 ch-card border-r z-30"
      >
        <div className="p-5 border-b border-[var(--ch-border)]">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-amber-400/25 to-red-500/20 border border-amber-400/40 flex items-center justify-center text-[var(--ch-gold)] group-hover:scale-105 transition">
              <Flame className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <span className="ch-display text-lg font-bold tracking-wide block leading-none">
                {t.appName}
              </span>
              <span className="text-[11px] text-[var(--ch-text-muted)]">
                Web Companion · {repo.mode === 'supabase' ? 'Supabase' : 'Demo'}
              </span>
            </div>
          </Link>
        </div>

        <Suspense fallback={<div className="flex-1 p-3" />}>
          <SidebarNavLinks />
        </Suspense>

        {/* Clear boundary between Fan navigation and Demo Admin / Moderator access */}
        <div className="px-3 pb-2">
          <Link
            href="/admin"
            className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-dashed border-[var(--ch-border)] text-[11px] text-[var(--ch-text-muted)] hover:text-[var(--ch-text)] hover:border-amber-500/40 transition"
          >
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--ch-gold)]" />
              Mod &amp; Quiz Desk
            </span>
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-bold uppercase">
              {user?.role === 'moderator' ? 'Mod Role' : 'Demo Admin'}
            </span>
          </Link>
        </div>

        <div className="p-4 border-t border-[var(--ch-border)]">
          {loadingUser ? (
            <div className="ch-elevated rounded-xl p-3 h-14 animate-pulse" />
          ) : user ? (
            <div className="ch-elevated rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className="h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold text-black shrink-0"
                    style={{ backgroundColor: user.avatarColor }}
                  >
                    {user.displayName.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold truncate">{user.displayName}</p>
                    <p className="text-[11px] text-[var(--ch-text-muted)] truncate">
                      @{user.handle} · {user.city}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  aria-label="Sign out"
                  title="Sign out"
                  className="p-1.5 rounded-lg hover:bg-white/10 text-[var(--ch-text-muted)]"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
              <div className="flex items-center justify-between text-[10px] pt-1.5 border-t border-[var(--ch-border)]">
                <span className="text-[var(--ch-gold)] font-bold">
                  Lv.{user.level} {user.levelTitle}
                </span>
                <span className="text-[var(--ch-text-muted)]">🔥 {user.streakDays}d · {user.xp} XP</span>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-[var(--ch-gold)] text-black font-bold py-2.5 text-sm hover:opacity-90 transition"
            >
              <LogIn className="h-4 w-4" />
              Sign In
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 md:pl-64 flex flex-col min-h-screen pb-20 md:pb-0">
        <header className="sticky top-0 z-20 backdrop-blur-xl bg-[var(--ch-bg)]/80 border-b border-[var(--ch-border)]">
          <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-2">
            <Link href="/" className="flex items-center gap-2 md:hidden">
              <Flame className="h-5 w-5 text-[var(--ch-gold)]" aria-hidden="true" />
              <span className="ch-display font-bold text-base">{t.appName}</span>
            </Link>

            <p className="hidden md:block text-xs text-[var(--ch-text-muted)]">{t.tagline}</p>

            <div className="flex items-center gap-2">
              {canInstallPwa && (
                <button
                  type="button"
                  onClick={() => void installPwa()}
                  className="px-2.5 py-1 rounded-lg bg-[var(--ch-gold)] text-black text-[11px] font-bold"
                >
                  Install PWA
                </button>
              )}

              <div className="inline-flex rounded-lg ch-elevated p-0.5 text-[11px]" role="group" aria-label="Language">
                {(['en', 'ta', 'tanglish'] as AppLocale[]).map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => setLocale(loc)}
                    className={`px-2 py-1 rounded-md font-medium transition ${
                      locale === loc
                        ? 'bg-[var(--ch-gold)] text-black font-semibold'
                        : 'text-[var(--ch-text-muted)] hover:text-[var(--ch-text)]'
                    }`}
                  >
                    {loc === 'en' ? 'EN' : loc === 'ta' ? 'தமிழ்' : 'Tanglish'}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle theme"
                className="p-2 rounded-lg ch-elevated text-[var(--ch-text-muted)] hover:text-[var(--ch-text)]"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((o) => !o)}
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
                            n.read ? 'border-[var(--ch-border)] opacity-70' : 'border-amber-500/40 bg-amber-500/10'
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
                              className="inline-block text-[11px] font-bold text-[var(--ch-gold)] underline"
                            >
                              Play Daily Cine-dle →
                            </Link>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="px-2.5 py-1.5 rounded-lg ch-elevated text-xs font-medium flex items-center gap-1.5 hover:border-amber-500/40 transition"
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: !loadingUser && user ? '#10B981' : '#9CA3AF' }}
                />
                <span>{loadingUser ? '...' : user ? `@${user.handle}` : 'Sign In'}</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6">
          <Suspense fallback={<div className="h-64 rounded-2xl ch-card animate-pulse" />}>
            {children}
          </Suspense>
        </main>
      </div>

      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 ch-card border-t backdrop-blur-lg">
        <Suspense fallback={<div className="h-16" />}>
          <MobileNavLinks />
        </Suspense>
      </nav>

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
                      ? 'border-amber-500/60 bg-amber-500/10'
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
                  {user?.id === u.id && <span className="text-[10px] font-bold text-[var(--ch-gold)]">ACTIVE</span>}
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
                <button type="submit" className="px-4 py-2 rounded-lg bg-[var(--ch-gold)] text-black text-xs font-bold">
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
