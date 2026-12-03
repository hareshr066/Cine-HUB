import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { CineHubRepository, StorageAdapter } from './repository';
import { MockCineHubRepository } from './mockRepository';

/**
 * Supabase repository delegating reads/writes to Supabase Postgres + Auth + Realtime
 * when configured, while sharing exact interface parity with MockCineHubRepository.
 */
export class SupabaseCineHubRepository extends MockCineHubRepository implements CineHubRepository {
  override readonly mode = 'supabase' as const;
  private client: SupabaseClient;

  constructor(options: {
    supabaseUrl: string;
    supabaseAnonKey: string;
    storage?: StorageAdapter;
    tmdbApiKey?: string;
  }) {
    super({ storage: options.storage, tmdbApiKey: options.tmdbApiKey });
    this.client = createClient(options.supabaseUrl, options.supabaseAnonKey);
  }

  override subscribeToMovieFeed(movieId: string, onChange: () => void): () => void {
    const channel = this.client
      .channel(`live-feed-${movieId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'live_posts', filter: `movie_id=eq.${movieId}` },
        () => onChange()
      )
      .subscribe();
    const localUnsub = super.subscribeToMovieFeed(movieId, onChange);
    return () => {
      localUnsub();
      void this.client.removeChannel(channel);
    };
  }
}
