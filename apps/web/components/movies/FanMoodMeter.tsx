'use client';

import type { LivePost, ReactionEmojiType } from '@cine-hub/core';

const REACTION_META: Array<{ key: ReactionEmojiType; label: string; emoji: string }> = [
  { key: 'mass', label: 'Mass', emoji: '🔥' },
  { key: 'goosebumps', label: 'Goosebumps', emoji: '⚡' },
  { key: 'emotional', label: 'Emotional', emoji: '🥹' },
  { key: 'boring', label: 'Boring', emoji: '😴' },
  { key: 'mokkai', label: 'Mokkai', emoji: '🫠' },
];

export function FanMoodMeter({ posts }: { posts: LivePost[] }) {
  const totals: Record<ReactionEmojiType, number> = {
    mass: 0,
    goosebumps: 0,
    emotional: 0,
    boring: 0,
    mokkai: 0,
  };

  for (const post of posts) {
    if (post.moderation.action === 'block' || post.moderation.action === 'hide') continue;
    for (const { key } of REACTION_META) {
      totals[key] += post.reactions[key] ?? 0;
    }
  }

  const grandTotal = Object.values(totals).reduce((a, b) => a + b, 0);
  const positiveRatio =
    grandTotal > 0
      ? Math.round(((totals.mass + totals.goosebumps + totals.emotional) / grandTotal) * 100)
      : 75;

  const moodLabel =
    positiveRatio >= 78
      ? 'Electric Theatre Buzz'
      : positiveRatio >= 60
        ? 'Positive FDFS Vibe'
        : positiveRatio >= 45
          ? 'Mixed Audience Pulse'
          : 'Lukewarm Reception';

  return (
    <section
      aria-label="Spoiler-Free Fan Mood Meter"
      className="ch-card rounded-2xl p-4 space-y-3"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold flex items-center gap-2">
            Spoiler-Free Fan Mood Meter
          </h2>
          <p className="text-xs text-[var(--ch-text-muted)]">
            Aggregated crowd energy · zero plot details revealed
          </p>
        </div>
        <span className="rounded-full bg-[var(--ch-gold-soft)] px-3 py-1 text-xs font-bold text-[var(--ch-gold)]">
          {moodLabel} ({positiveRatio}%)
        </span>
      </div>

      <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-amber-500 via-yellow-400 to-emerald-400 transition-all duration-500"
          style={{ width: `${positiveRatio}%` }}
        />
      </div>

      <div className="grid grid-cols-5 gap-2 pt-1">
        {REACTION_META.map((item) => {
          const count = totals[item.key];
          const pct = grandTotal > 0 ? Math.round((count / grandTotal) * 100) : 0;
          return (
            <div
              key={item.key}
              className="ch-elevated rounded-xl p-2 text-center"
            >
              <div className="text-base" aria-hidden="true">
                {item.emoji}
              </div>
              <div className="text-[11px] font-semibold truncate">{item.label}</div>
              <div className="text-[10px] text-[var(--ch-text-muted)]">
                {count} ({pct}%)
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
