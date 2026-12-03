'use client';

import { useEffect, useMemo, useState } from 'react';
import { Filter, Play, Radio, Square, Zap } from 'lucide-react';
import type { LivePost, MomentTag, ShowPhase } from '@cine-hub/core';
import { useCineHub } from '@/components/providers/CineHubProvider';
import { ReactionCard } from '@/components/feed/ReactionCard';

interface LiveThreadPanelProps {
  movieId: string;
  posts: LivePost[];
  hasWatched: boolean;
  onUnlockWatched: () => void;
  onRefresh: () => void;
}

const PHASES: Array<ShowPhase | 'all'> = ['all', 'before_show', 'intro', 'interval', 'post_interval', 'climax', 'after_show'];
const MOMENTS: Array<MomentTag | 'all'> = ['all', 'intro', 'interval_block', 'climax', 'bgm', 'comedy'];

export function LiveThreadPanel({
  movieId,
  posts,
  hasWatched,
  onUnlockWatched,
  onRefresh,
}: LiveThreadPanelProps) {
  const { repo, t } = useCineHub();
  const [phaseFilter, setPhaseFilter] = useState<ShowPhase | 'all'>('all');
  const [momentFilter, setMomentFilter] = useState<MomentTag | 'all'>('all');
  const [spoilerFreeOnly, setSpoilerFreeOnly] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [visibleLimit, setVisibleLimit] = useState(20);

  useEffect(() => {
    if (!simulating) return;
    const id = setInterval(() => {
      void repo.simulateLiveReaction(movieId);
    }, 2800);
    return () => clearInterval(id);
  }, [simulating, repo, movieId]);

  const filtered = useMemo(() => {
    return posts.filter((p) => {
      if (p.moderation.action === 'block') return false;
      if (phaseFilter !== 'all' && p.phase !== phaseFilter) return false;
      if (momentFilter !== 'all' && p.momentTag !== momentFilter) return false;
      if (spoilerFreeOnly && p.effectiveSpoilerTag !== 'spoiler_free') return false;
      return true;
    });
  }, [posts, phaseFilter, momentFilter, spoilerFreeOnly]);

  const visiblePosts = filtered.slice(0, visibleLimit);

  return (
    <section aria-label="Live Reaction Thread" className="space-y-4">
      <div className="ch-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600/20 border border-red-500/40 px-2.5 py-1 text-xs font-bold text-red-400">
            <Radio className="h-3.5 w-3.5 animate-live-dot" />
            LIVE THREAD
          </span>
          <span className="text-xs text-[var(--ch-text-muted)]">{filtered.length} reactions</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void repo.simulateLiveReaction(movieId)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl ch-elevated text-xs font-semibold"
          >
            <Zap className="h-3.5 w-3.5 text-[var(--ch-gold)]" /> Drop 1 Live Reaction
          </button>

          <button
            type="button"
            onClick={() => setSimulating((s) => !s)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold ${
              simulating ? 'bg-red-600 text-white' : 'bg-[var(--ch-gold)] text-black'
            }`}
          >
            {simulating ? <><Square className="h-3.5 w-3.5" /> Stop Stream</> : <><Play className="h-3.5 w-3.5" /> Simulate Release Day</>}
          </button>
        </div>
      </div>

      <div className="ch-card rounded-2xl p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-xs font-semibold flex items-center gap-1.5 text-[var(--ch-text-muted)]">
            <Filter className="h-3.5 w-3.5" /> Filter by Show Phase & Moment
          </span>
          <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
            <input type="checkbox" checked={spoilerFreeOnly} onChange={(e) => setSpoilerFreeOnly(e.target.checked)} className="accent-amber-400" />
            <span>Spoiler-free only</span>
          </label>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {PHASES.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPhaseFilter(p)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium ${
                phaseFilter === p ? 'bg-[var(--ch-gold)] text-black font-semibold' : 'ch-elevated text-[var(--ch-text-muted)]'
              }`}
            >
              {p === 'all' ? 'All Phases' : t.phases[p]}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {MOMENTS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMomentFilter(m)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium ${
                momentFilter === m ? 'bg-white/20 text-[var(--ch-text)] font-semibold' : 'bg-white/5 text-[var(--ch-text-muted)]'
              }`}
            >
              {m === 'all' ? 'All Moments' : `#${m.replace('_', ' ')}`}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {visiblePosts.map((post) => (
          <ReactionCard
            key={post.id}
            post={post}
            hasWatched={hasWatched}
            onUnlockWatched={onUnlockWatched}
            onUpdated={onRefresh}
          />
        ))}
        {filtered.length > visibleLimit && (
          <button
            type="button"
            onClick={() => setVisibleLimit((v) => v + 20)}
            className="w-full py-2.5 rounded-xl ch-card text-xs font-semibold"
          >
            Load more reactions ({filtered.length - visibleLimit} remaining)
          </button>
        )}
      </div>
    </section>
  );
}
