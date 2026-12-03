'use client';

import type { Movie } from '@cine-hub/core';

interface PosterArtProps {
  movie: Movie;
  compact?: boolean;
  clean?: boolean;
}

const GENRE_COLOR_MAP: Record<string, string> = {
  Action: 'bg-red-500/25 border-red-400/50 text-red-100',
  Thriller: 'bg-sky-500/25 border-sky-400/50 text-sky-100',
  'Sci-Fi': 'bg-indigo-500/25 border-indigo-400/50 text-indigo-100',
  Musical: 'bg-fuchsia-500/25 border-fuchsia-400/50 text-fuchsia-100',
  Romance: 'bg-pink-500/25 border-pink-400/50 text-pink-100',
  Comedy: 'bg-emerald-500/25 border-emerald-400/50 text-emerald-100',
  Family: 'bg-amber-500/25 border-amber-400/50 text-amber-100',
  Drama: 'bg-amber-500/25 border-amber-400/50 text-amber-100',
  Crime: 'bg-orange-500/25 border-orange-400/50 text-orange-100',
};

export function getGenreBadgeClass(genre: string): string {
  return GENRE_COLOR_MAP[genre] ?? 'bg-white/15 border-white/25 text-white';
}

/**
 * Letterboxd-ratio (2:3) poster frame. Renders TMDB posterUrl when configured,
 * otherwise generates copyright-free theatrical cinema poster art with SVG motifs.
 */
export function PosterArt({ movie, compact = false, clean = false }: PosterArtProps) {
  const { primary, secondary, accent, motif } = movie.posterTheme;
  const leadGenre = movie.genres[0] ?? 'Drama';

  return (
    <div
      className={`relative overflow-hidden select-none ch-poster-frame ${
        compact ? 'aspect-[2/3] w-16 shrink-0' : 'aspect-[2/3] w-full'
      }`}
      style={{
        background: `linear-gradient(155deg, ${primary} 0%, ${secondary} 70%, #090C10 100%)`,
      }}
      aria-label={`${movie.title} poster`}
    >
      {movie.posterUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={movie.posterUrl}
          alt={`${movie.title} (${movie.year}) poster`}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      ) : (
        <>
          <svg
            viewBox="0 0 300 450"
            className="absolute inset-0 h-full w-full opacity-95"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id={`glow-${movie.id}`} cx="50%" cy="30%" r="62%">
                <stop offset="0%" stopColor={accent} stopOpacity="0.48" />
                <stop offset="100%" stopColor={accent} stopOpacity="0" />
              </radialGradient>
              <linearGradient id={`beam-${movie.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
              </linearGradient>
            </defs>

            <rect width="300" height="450" fill={`url(#glow-${movie.id})`} />
            <polygon points="24,0 135,0 260,450 96,450" fill={`url(#beam-${movie.id})`} />

            {[40, 100, 160, 220, 280, 340, 400].map((y) => (
              <g key={y} fill="#ffffff" fillOpacity="0.09">
                <rect x="6" y={y} width="5" height="12" rx="1.5" />
                <rect x="289" y={y} width="5" height="12" rx="1.5" />
              </g>
            ))}

            <rect
              x="16"
              y="16"
              width="268"
              height="418"
              rx="8"
              fill="none"
              stroke={accent}
              strokeOpacity="0.32"
              strokeWidth="1.25"
            />

            {motif === 'crown' && (
              <g transform="translate(150, 165)" fill="none" stroke={accent} strokeWidth="3.5">
                <polygon points="-58,32 -42,-28 0,6 42,-28 58,32" fill={accent} fillOpacity="0.22" />
                <circle cx="0" cy="-38" r="8" fill={accent} />
                <circle cx="-42" cy="-36" r="5" fill={accent} />
                <circle cx="42" cy="-36" r="5" fill={accent} />
                <line x1="-68" y1="48" x2="68" y2="48" strokeOpacity="0.65" />
              </g>
            )}
            {motif === 'wave' && (
              <g fill="none" stroke={accent} strokeWidth="3">
                <circle cx="150" cy="142" r="50" strokeOpacity="0.45" />
                <circle cx="150" cy="142" r="24" fill={accent} fillOpacity="0.24" />
                <path d="M35 210 Q95 180 150 210 T265 210" />
                <path d="M35 234 Q95 204 150 234 T265 234" strokeOpacity="0.55" />
              </g>
            )}
            {(motif === 'compass' || motif === 'reel') && (
              <g transform="translate(150, 160)" fill="none" stroke={accent} strokeWidth="2.5">
                <circle cx="0" cy="0" r="58" strokeDasharray="6 4" />
                <circle cx="0" cy="0" r="22" strokeOpacity="0.6" />
                <polygon points="0,-54 14,0 0,54 -14,0" fill={accent} fillOpacity="0.24" />
                <polygon points="-54,0 0,-14 54,0 0,14" strokeOpacity="0.7" />
              </g>
            )}
            {motif === 'drum' && (
              <g transform="translate(150, 162)" fill="none" stroke={accent} strokeWidth="3">
                <circle cx="0" cy="0" r="54" fill={accent} fillOpacity="0.18" />
                <circle cx="0" cy="0" r="34" strokeOpacity="0.7" />
                <line x1="-48" y1="-28" x2="48" y2="28" strokeOpacity="0.55" />
                <line x1="48" y1="-28" x2="-48" y2="28" strokeOpacity="0.55" />
              </g>
            )}
            {motif === 'flame' && (
              <g transform="translate(150, 166)" fill="none" stroke={accent} strokeWidth="3">
                <path
                  d="M0,-64 C38,-26 48,26 0,58 C-48,26 -38,-26 0,-64 Z"
                  fill={accent}
                  fillOpacity="0.24"
                />
                <path d="M0,-28 C18,-6 20,24 0,42 C-20,24 -18,-6 0,-28 Z" />
              </g>
            )}
          </svg>

          {!compact && !clean && (
            <div className="relative z-10 flex h-full flex-col justify-between p-3">
              <div className="flex items-center justify-between gap-1.5">
                <span className="rounded bg-black/55 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-zinc-200 uppercase backdrop-blur-sm">
                  {movie.year} · {leadGenre}
                </span>
                {movie.isLiveFdfs && (
                  <span className="inline-flex items-center gap-1 rounded bg-red-600/95 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-white uppercase">
                    <span className="h-1.5 w-1.5 rounded-full bg-white animate-live-dot" />
                    FDFS
                  </span>
                )}
              </div>

              <div className="rounded-lg bg-gradient-to-t from-black/95 via-black/75 to-transparent p-2 pt-7">
                <p className="text-[10px] font-medium text-amber-300/95 truncate">{movie.tamilTitle}</p>
                <h3 className="ch-display text-base sm:text-lg font-bold leading-tight text-white line-clamp-2">
                  {movie.title}
                </h3>
                <p className="mt-0.5 truncate text-[10px] text-zinc-300">
                  {movie.directorName}
                </p>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
