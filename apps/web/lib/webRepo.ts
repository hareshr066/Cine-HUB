import {
  createCineHubRepository,
  type CineHubRepository,
  type StorageAdapter,
} from '@cine-hub/api';

const browserStorage: StorageAdapter | undefined =
  typeof window !== 'undefined' && window.localStorage
    ? {
        getItem: (k) => window.localStorage.getItem(k),
        setItem: (k, v) => window.localStorage.setItem(k, v),
        removeItem: (k) => window.localStorage.removeItem(k),
      }
    : undefined;

let cachedRepo: CineHubRepository | null = null;

export function getWebRepository(): CineHubRepository {
  if (cachedRepo) return cachedRepo;
  cachedRepo = createCineHubRepository({
    storage: browserStorage,
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
    supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    tmdbApiKey: process.env.NEXT_PUBLIC_TMDB_API_KEY,
  });
  return cachedRepo;
}
