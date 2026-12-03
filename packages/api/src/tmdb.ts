import type { Movie } from '@cine-hub/core';

export const TMDB_ATTRIBUTION =
  'This product uses the TMDB API but is not endorsed or certified by TMDB.';

export interface TmdbProvider {
  readonly isConfigured: boolean;
  readonly attribution: string;
  fetchTamilCatalog(fallbackMovies: Movie[]): Promise<Movie[]>;
}

interface CacheEntry {
  expiresAt: number;
  data: Movie[];
}

/**
 * TMDB Tamil metadata adapter behind an interface.
 * Caches aggressively (30 min TTL) for patchy mobile networks and falls back
 * cleanly to seeded placeholder metadata when TMDB credentials are omitted.
 */
export class CachedTmdbProvider implements TmdbProvider {
  readonly attribution = TMDB_ATTRIBUTION;
  private apiKey?: string;
  private cache: CacheEntry | null = null;
  private readonly ttlMs = 30 * 60 * 1000;

  constructor(apiKey?: string) {
    this.apiKey = apiKey?.trim() || undefined;
  }

  get isConfigured(): boolean {
    return Boolean(this.apiKey);
  }

  async fetchTamilCatalog(fallbackMovies: Movie[]): Promise<Movie[]> {
    if (this.cache && Date.now() < this.cache.expiresAt) {
      return this.cache.data;
    }

    if (!this.apiKey) {
      this.cache = { expiresAt: Date.now() + this.ttlMs, data: fallbackMovies };
      return fallbackMovies;
    }

    try {
      const urls = [1, 2].map(
        (page) =>
          `https://api.themoviedb.org/3/discover/movie?with_original_language=ta&sort_by=popularity.desc&page=${page}&api_key=${encodeURIComponent(
            this.apiKey!
          )}`
      );
      const responses = await Promise.all(urls.map((u) => fetch(u)));
      const results: Array<{
        id: number;
        title: string;
        original_title?: string;
        overview?: string;
        release_date?: string;
        poster_path?: string | null;
        vote_average?: number;
        vote_count?: number;
      }> = [];

      for (const resp of responses) {
        if (!resp.ok) continue;
        const json = (await resp.json()) as { results?: typeof results };
        if (json.results) results.push(...json.results);
      }

      const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
      const byTitle = new Map(results.map((r) => [norm(r.title), r]));

      const enrichedLocal = fallbackMovies.map((movie) => {
        const match = byTitle.get(norm(movie.title));
        if (!match) return movie;
        return {
          ...movie,
          tmdbId: match.id,
          posterUrl: match.poster_path
            ? `https://image.tmdb.org/t/p/w342${match.poster_path}`
            : movie.posterUrl,
          synopsis: movie.synopsis || match.overview || '',
        };
      });

      this.cache = { expiresAt: Date.now() + this.ttlMs, data: enrichedLocal };
      return enrichedLocal;
    } catch {
      return fallbackMovies;
    }
  }
}
