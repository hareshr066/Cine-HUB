'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  I18N,
  type AppLocale,
  type AppNotification,
  type MobileTranslationPack,
  type Movie,
  type ThemeMode,
  type User,
} from '@cine-hub/core';
import type { CineHubRepository } from '@cine-hub/api';
import { getWebRepository } from '@/lib/webRepo';

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface CineHubContextValue {
  repo: CineHubRepository;
  user: User | null;
  loadingUser: boolean;
  movies: Movie[];
  locale: AppLocale;
  t: MobileTranslationPack;
  theme: ThemeMode;
  watchedMovieIds: string[];
  watchlistIds: string[];
  notifications: AppNotification[];
  authModalOpen: boolean;
  logModalOpen: boolean;
  logModalMovieId: string | null;
  globalSearch: string;
  canInstallPwa: boolean;
  installPwa: () => Promise<void>;
  setAuthModalOpen: (open: boolean) => void;
  openLogModal: (movieId?: string) => void;
  closeLogModal: () => void;
  setGlobalSearch: (q: string) => void;
  setLocale: (loc: AppLocale) => void;
  toggleTheme: () => void;
  signInDemo: (userIdOrHandle: string, displayName?: string, city?: string) => Promise<User>;
  signOut: () => Promise<void>;
  toggleWatched: (movieId: string) => Promise<boolean>;
  toggleWatchlist: (movieId: string) => Promise<boolean>;
  refreshSession: () => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
}

const CineHubContext = createContext<CineHubContextValue | null>(null);

export function CineHubProvider({ children }: { children: React.ReactNode }) {
  const repo = useMemo(() => getWebRepository(), []);
  const [user, setUser] = useState<User | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [watchedMovieIds, setWatchedMovieIds] = useState<string[]>([]);
  const [watchlistIds, setWatchlistIds] = useState<string[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [locale, setLocaleState] = useState<AppLocale>('en');
  const [theme, setThemeState] = useState<ThemeMode>('dark');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [logModalOpen, setLogModalOpen] = useState(false);
  const [logModalMovieId, setLogModalMovieId] = useState<string | null>(null);
  const [globalSearch, setGlobalSearch] = useState('');
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  const refreshSession = useCallback(async () => {
    try {
      const [current, catalog] = await Promise.all([repo.getCurrentUser(), repo.listMovies()]);
      setUser(current);
      setMovies(catalog);
      if (current) {
        const [watched, watchlist, notifs] = await Promise.all([
          repo.getWatchedMovieIds(current.id),
          repo.getWatchlistMovieIds(current.id),
          repo.listNotifications(current.id),
        ]);
        setWatchedMovieIds(watched);
        setWatchlistIds(watchlist);
        setNotifications(notifs);
      } else {
        setWatchedMovieIds([]);
        setWatchlistIds([]);
        setNotifications([]);
      }
    } finally {
      setLoadingUser(false);
    }
  }, [repo]);

  useEffect(() => {
    let active = true;
    async function init() {
      const [current, catalog] = await Promise.all([repo.getCurrentUser(), repo.listMovies()]);
      if (!active) return;
      setUser(current);
      setMovies(catalog);
      if (current) {
        const [watched, watchlist, notifs] = await Promise.all([
          repo.getWatchedMovieIds(current.id),
          repo.getWatchlistMovieIds(current.id),
          repo.listNotifications(current.id),
        ]);
        if (!active) return;
        setWatchedMovieIds(watched);
        setWatchlistIds(watchlist);
        setNotifications(notifs);
      }
      if (typeof window !== 'undefined') {
        const savedLocale = window.localStorage.getItem('cine_hub_locale') as AppLocale | null;
        if (savedLocale && (savedLocale === 'en' || savedLocale === 'ta' || savedLocale === 'tanglish')) {
          setLocaleState(savedLocale);
        }
        const savedTheme = window.localStorage.getItem('cine_hub_theme') as ThemeMode | null;
        const initialTheme = savedTheme === 'light' ? 'light' : 'dark';
        setThemeState(initialTheme);
        document.documentElement.setAttribute('data-theme', initialTheme);
      }
      setLoadingUser(false);
    }
    void init();

    if (typeof window !== 'undefined') {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js').catch(() => undefined);
      }
      const onPrompt = (e: Event) => {
        e.preventDefault();
        setInstallPrompt(e as BeforeInstallPromptEvent);
      };
      window.addEventListener('beforeinstallprompt', onPrompt);
      return () => {
        active = false;
        window.removeEventListener('beforeinstallprompt', onPrompt);
      };
    }
    return () => {
      active = false;
    };
  }, [repo]);

  const installPwa = useCallback(async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  }, [installPrompt]);

  const setLocale = useCallback((loc: AppLocale) => {
    setLocaleState(loc);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('cine_hub_locale', loc);
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: ThemeMode = prev === 'dark' ? 'light' : 'dark';
      if (typeof window !== 'undefined') {
        window.localStorage.setItem('cine_hub_theme', next);
        document.documentElement.setAttribute('data-theme', next);
      }
      return next;
    });
  }, []);

  const signInDemo = useCallback(
    async (userIdOrHandle: string, displayName?: string, city?: string) => {
      const loggedIn = await repo.signInDemo(userIdOrHandle, displayName, city);
      await refreshSession();
      setAuthModalOpen(false);
      return loggedIn;
    },
    [repo, refreshSession]
  );

  const signOut = useCallback(async () => {
    await repo.signOut();
    await refreshSession();
  }, [repo, refreshSession]);

  const toggleWatched = useCallback(
    async (movieId: string) => {
      if (!user) {
        setAuthModalOpen(true);
        return false;
      }
      const currentlyWatched = watchedMovieIds.includes(movieId);
      const next = await repo.setWatchedStatus(user.id, movieId, !currentlyWatched);
      const updated = await repo.getWatchedMovieIds(user.id);
      setWatchedMovieIds(updated);
      return next;
    },
    [repo, user, watchedMovieIds]
  );

  const toggleWatchlist = useCallback(
    async (movieId: string) => {
      if (!user) {
        setAuthModalOpen(true);
        return false;
      }
      const isListed = await repo.toggleWatchlist(movieId);
      const updated = await repo.getWatchlistMovieIds(user.id);
      setWatchlistIds(updated);
      return isListed;
    },
    [repo, user]
  );

  const openLogModal = useCallback(
    (movieId?: string) => {
      if (!user) {
        setAuthModalOpen(true);
        return;
      }
      setLogModalMovieId(movieId ?? movies[0]?.id ?? 'jana-nayagan');
      setLogModalOpen(true);
    },
    [user, movies]
  );

  const closeLogModal = useCallback(() => {
    setLogModalOpen(false);
  }, []);

  const markNotificationRead = useCallback(
    async (id: string) => {
      await repo.markNotificationRead(id);
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    },
    [repo]
  );

  const value: CineHubContextValue = {
    repo,
    user,
    loadingUser,
    movies,
    locale,
    t: I18N[locale],
    theme,
    watchedMovieIds,
    watchlistIds,
    notifications,
    authModalOpen,
    logModalOpen,
    logModalMovieId,
    globalSearch,
    canInstallPwa: Boolean(installPrompt),
    installPwa,
    setAuthModalOpen,
    openLogModal,
    closeLogModal,
    setGlobalSearch,
    setLocale,
    toggleTheme,
    signInDemo,
    signOut,
    toggleWatched,
    toggleWatchlist,
    refreshSession,
    markNotificationRead,
  };

  return <CineHubContext.Provider value={value}>{children}</CineHubContext.Provider>;
}

export function useCineHub() {
  const ctx = useContext(CineHubContext);
  if (!ctx) {
    throw new Error('useCineHub must be used within CineHubProvider');
  }
  return ctx;
}
