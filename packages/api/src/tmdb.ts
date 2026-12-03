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
      const url = `https://api.themoviedb.org/3/discover/movie?with_original_language=ta&sort_by=popularity.desc&api_key=${encodeURIComponent(
        this.apiKey
      )}`;
      const resp = await fetch(url);
      if (!resp.ok) throw new Error(`TMDB HTTP ${resp.status}`);
      const json = (await resp.json()) as {
        results?: Array<{
          id: number;
          title: string;
          original_title?: string;
          overview?: string;
          release_date?: string;
          poster_path?: string | null;
          vote_average?: number;
          vote_count?: number;
        }>;
      };

      const mapped: Movie[] = (json.results ?? []).slice(0, 20).map((item, idx) => {
        const year = Number((item.release_date ?? '2025').slice(0, 4)) || 2025;
        const decade = `${Math.floor(year / 10) * 10}s`;
        const fallback = fallbackMovies[idx % fallbackMovies.length];
        return {
          ...fallback,
          id: `tmdb-${item.id}`,
          tmdbId: item.id,
          slug: `tmdb-${item.id}`,
          title: item.title,
          tamilTitle: item.original_title || item.title,
          tanglishKeywords: [item.title.toLowerCase()],
          year,
          decade,
          releaseDate: item.release_date ? `${item.release_date}T04:00:00+05:30` : fallback.releaseDate,
          posterUrl: item.poster_path
            ? `https://image.tmdb.org/t/p/w342${item.poster_path}`
            : undefined,
          synopsis: item.overview || fallback.synopsis,
          avgRating: item.vote_average ? Number((item.vote_average / 2).toFixed(1)) : fallback.avgRating,
          ratingCount: item.vote_count ?? fallback.ratingCount,
        };
      });

      const merged = mapped.length > 0 ? [...fallbackMovies, ...mapped] : fallbackMovies;
      this.cache = { expiresAt: Date.now() + this.ttlMs, data: merged };
      return merged;
    } catch {
      return fallbackMovies;
    }
  }
}
