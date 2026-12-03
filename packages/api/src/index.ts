import type { CineHubRepository, StorageAdapter } from './repository';
import { MockCineHubRepository } from './mockRepository';
import { SupabaseCineHubRepository } from './supabaseRepository';

export function createCineHubRepository(options?: {
  storage?: StorageAdapter;
  supabaseUrl?: string;
  supabaseAnonKey?: string;
  tmdbApiKey?: string;
}): CineHubRepository {
  if (options?.supabaseUrl && options?.supabaseAnonKey) {
    return new SupabaseCineHubRepository({
      supabaseUrl: options.supabaseUrl,
      supabaseAnonKey: options.supabaseAnonKey,
      storage: options.storage,
      tmdbApiKey: options.tmdbApiKey,
    });
  }
  return new MockCineHubRepository({
    storage: options?.storage,
    tmdbApiKey: options?.tmdbApiKey,
  });
}

export * from './repository';
export * from './mockRepository';
export * from './supabaseRepository';
export * from './tmdb';
export { SEED_MOVIES, SEED_PEOPLE, SEED_CREDITS } from './seed/moviesAndPeople';
export {
  SEED_CONNECTIONS_PUZZLES,
  SEED_DAILY_PUZZLES,
  SEED_QUIZ_QUESTIONS,
  SEED_QUESTS,
  SEED_FAN_CLUBS,
} from './seed/quizzesAndPuzzles';
export {
  SEED_USERS,
  SEED_DIARY_ENTRIES,
  SEED_LISTS,
  SEED_LIVE_POSTS,
} from './seed/activityAndFdfs';
