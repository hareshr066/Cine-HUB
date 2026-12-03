'use client';

import type { Movie } from '@cine-hub/core';

interface PosterArtProps {
  movie: Movie;
  compact?: boolean;
}

const GENRE_COLOR_MAP: Record<string, string> = {
  Action: 'bg-red-500/25 border-red-400/50 text-red-200',
  Thriller: 'bg-sky-500/25 border-sky-400/50 text-sky-200',
  Sci: 'bg-indigo-500/25 border-indigo-400/50 text-indigo-200',
  'Sci-Fi': 'bg-indigo-500/25 border-indigo-400/50 text-indigo-200',
  Musical: 'bg-fuchsia-500/25 border-fuchsia-400/50 text-fuchsia-200',
  Romance: 'bg-pink-500/25 border-pink-400/50 text-pink-200',
  Comedy: 'bg-emerald-500/25 border-emerald-400/50 text-emerald-200',
  Family: 'bg-amber-500/25 border-amber-400/50 text-amber-200',
  Drama: 'bg-amber-500/25 border-amber-400/50 text-amber-200',
  Crime: 'bg-orange-500/25 border-orange-400/50 text-orange-200',
};

export function getGenreBadgeClass(genre: string): string {
  return GENRE_COLOR_MAP[genre] ?? 'bg-white/15 border-white/25 text-white';
}

/**
 * Original copyright-free SVG theatrical poster generator with film-strip borders,
 * spotlight beams, motif illustrations, color-coded genre pills, and creator credits.
 */
export function PosterArt({ movie, compact = false }: PosterArtProps) {
  const { primary, secondary, accent, motif } = movie.posterTheme;
  const leadGenre = movie.genres[0] ?? 'Drama';

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-white/15 select-none ${
        compact ? 'aspect-[3/4] w-24 shrink-0' : 'aspect-[3/4] w-full'
      }`}
      style={{
        background: `linear-gradient(155deg, ${primary} 0%, ${secondary} 68%, #07080C 100%)`,
      }}
      aria-label={`${movie.title} poster illustration`}
    >
      <svg
        viewBox="0 0 300 400"
        className="absolute inset-0 h-full w-full opacity-95"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`glow-${movie.id}`} cx="50%" cy="32%" r="60%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.5" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`beam-${movie.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>

        <rect width="300" height="400" fill={`url(#glow-${movie.id})`} />
        <polygon points="30,0 135,0 245,400 105,400" fill={`url(#beam-${movie.id})`} />

        {/* Subtle cinema film-strip sprocket holes on left & right */}
        {[35, 85, 135, 185, 235, 285, 335].map((y) => (
          <g key={y} fill="#ffffff" fillOpacity="0.12">
            <rect x="6" y={y} width="6" height="12" rx="2" />
            <rect x="288" y={y} width="6" height="12" rx="2" />
          </g>
        ))}

        <rect
          x="18"
          y="16"
          width="264"
          height="368"
          rx="12"
          fill="none"
          stroke={accent}
          strokeOpacity="0.35"
          strokeWidth="1.5"
        />

        {motif === 'crown' && (
          <g transform="translate(150, 145)" fill="none" stroke={accent} strokeWidth="3.5">
            <polygon points="-58,32 -42,-28 0,6 42,-28 58,32" fill={accent} fillOpacity="0.2" />
            <circle cx="0" cy="-38" r="8" fill={accent} />
            <circle cx="-42" cy="-36" r="5" fill={accent} />
            <circle cx="42" cy="-36" r="5" fill={accent} />
            <line x1="-68" y1="48" x2="68" y2="48" strokeOpacity="0.65" />
          </g>
        )}
        {motif === 'wave' && (
          <g fill="none" stroke={accent} strokeWidth="3">
            <circle cx="150" cy="122" r="50" strokeOpacity="0.45" />
            <circle cx="150" cy="122" r="24" fill={accent} fillOpacity="0.24" />
            <path d="M35 190 Q95 160 150 190 T265 190" />
            <path d="M35 214 Q95 184 150 214 T265 214" strokeOpacity="0.55" />
          </g>
        )}
        {(motif === 'compass' || motif === 'reel') && (
          <g transform="translate(150, 140)" fill="none" stroke={accent} strokeWidth="2.5">
            <circle cx="0" cy="0" r="58" strokeDasharray="6 4" />
            <circle cx="0" cy="0" r="22" strokeOpacity="0.6" />
            <polygon points="0,-54 14,0 0,54 -14,0" fill={accent} fillOpacity="0.24" />
            <polygon points="-54,0 0,-14 54,0 0,14" strokeOpacity="0.7" />
          </g>
        )}
        {motif === 'drum' && (
          <g transform="translate(150, 142)" fill="none" stroke={accent} strokeWidth="3">
            <circle cx="0" cy="0" r="54" fill={accent} fillOpacity="0.18" />
            <circle cx="0" cy="0" r="34" strokeOpacity="0.7" />
            <line x1="-48" y1="-28" x2="48" y2="28" strokeOpacity="0.55" />
            <line x1="48" y1="-28" x2="-48" y2="28" strokeOpacity="0.55" />
          </g>
        )}
        {motif === 'flame' && (
          <g transform="translate(150, 146)" fill="none" stroke={accent} strokeWidth="3">
            <path
              d="M0,-64 C38,-26 48,26 0,58 C-48,26 -38,-26 0,-64 Z"
              fill={accent}
              fillOpacity="0.24"
            />
            <path d="M0,-28 C18,-6 20,24 0,42 C-20,24 -18,-6 0,-28 Z" />
          </g>
        )}
      </svg>

      {!compact && (
        <div className="relative z-10 flex h-full flex-col justify-between p-4">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase backdrop-blur ${getGenreBadgeClass(
                leadGenre
              )}`}
            >
              {movie.certification} · {leadGenre}
            </span>
            {movie.isLiveFdfs ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600/90 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-white animate-live-dot" />
                LIVE FDFS
              </span>
            ) : (
              <span className="rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                {movie.year}
              </span>
            )}
          </div>

          <div className="rounded-xl bg-gradient-to-t from-black/95 via-black/75 to-transparent p-2.5 pt-8">
            <p className="text-xs font-medium text-amber-300/95">{movie.tamilTitle}</p>
            <h3 className="ch-display text-xl font-bold leading-tight tracking-wide text-white">
              {movie.title}
            </h3>
            <p className="mt-1 line-clamp-1 text-[11px] text-zinc-300">
              {movie.heroName} · {movie.musicDirectorName}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
