import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';
import { create } from 'zustand';
import {
  I18N,
  type AppLocale,
  type ThemeMode,
  type User,
} from '@cine-hub/core';
import {
  createCineHubRepository,
  type CineHubRepository,
  type StorageAdapter,
} from '@cine-hub/api';
import { getThemeTokens, type CineThemeTokens } from '@cine-hub/ui';

const mobileStorageAdapter: StorageAdapter = {
  getItem: (key) => AsyncStorage.getItem(key),
  setItem: (key, value) => AsyncStorage.setItem(key, value),
  removeItem: (key) => AsyncStorage.removeItem(key),
};

export const mobileRepo: CineHubRepository = createCineHubRepository({
  storage: mobileStorageAdapter,
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL,
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
  tmdbApiKey: process.env.EXPO_PUBLIC_TMDB_API_KEY,
});

export async function triggerHaptic(kind: 'light' | 'medium' | 'success' = 'light') {
  if (Platform.OS === 'web') return;
  try {
    if (kind === 'success') {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else if (kind === 'medium') {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } else {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  } catch {
    // Ignore on unsupported devices
  }
}

export async function requestPushAfterValue(): Promise<'granted' | 'denied' | 'web'> {
  if (Platform.OS === 'web') return 'web';
  try {
    const existing = await Notifications.getPermissionsAsync();
    if (existing.status === 'granted') return 'granted';
    const res = await Notifications.requestPermissionsAsync();
    return res.status === 'granted' ? 'granted' : 'denied';
  } catch {
    return 'denied';
  }
}

interface AppStoreState {
  initialized: boolean;
  user: User | null;
  theme: ThemeMode;
  tokens: CineThemeTokens;
  locale: AppLocale;
  t: (typeof I18N)['en'];
  watchedMovieIds: string[];
  watchlistMovieIds: string[];
  offlineQueueCount: number;
  dataRevision: number;
  init: () => Promise<void>;
  refreshUserState: () => Promise<void>;
  setLocale: (loc: AppLocale) => void;
  toggleTheme: () => void;
  toggleWatched: (movieId: string) => Promise<boolean>;
  toggleWatchlist: (movieId: string) => Promise<boolean>;
  bumpRevision: () => void;
}

export const useAppStore = create<AppStoreState>((set, get) => ({
  initialized: false,
  user: null,
  theme: 'dark',
  tokens: getThemeTokens('dark'),
  locale: 'en',
  t: I18N.en,
  watchedMovieIds: [],
  watchlistMovieIds: [],
  offlineQueueCount: 0,
  dataRevision: 0,

  init: async () => {
    if (get().initialized) return;
    await get().refreshUserState();
    set({ initialized: true });
  },

  refreshUserState: async () => {
    const user = await mobileRepo.getCurrentUser();
    const [watched, watchlist, queueCount] = user
      ? await Promise.all([
          mobileRepo.getWatchedMovieIds(user.id),
          mobileRepo.getWatchlistMovieIds(user.id),
          mobileRepo.getOfflineQueueCount(),
        ])
      : [[], [], 0];
    const locale = user?.locale ?? get().locale;
    set({
      user,
      locale,
      t: I18N[locale],
      watchedMovieIds: watched,
      watchlistMovieIds: watchlist,
      offlineQueueCount: queueCount,
    });
  },

  setLocale: (loc) => {
    set({ locale: loc, t: I18N[loc] });
    void mobileRepo.updatePreferences({ locale: loc });
  },

  toggleTheme: () => {
    const next: ThemeMode = get().theme === 'dark' ? 'light' : 'dark';
    set({ theme: next, tokens: getThemeTokens(next) });
  },

  toggleWatched: async (movieId) => {
    const user = get().user;
    if (!user) return false;
    void triggerHaptic('medium');
    const current = get().watchedMovieIds.includes(movieId);
    const next = await mobileRepo.setWatchedStatus(user.id, movieId, !current);
    await get().refreshUserState();
    get().bumpRevision();
    return next;
  },

  toggleWatchlist: async (movieId) => {
    void triggerHaptic('light');
    const added = await mobileRepo.toggleWatchlist(movieId);
    await get().refreshUserState();
    get().bumpRevision();
    return added;
  },

  bumpRevision: () => set((s) => ({ dataRevision: s.dataRevision + 1 })),
}));
