'use client';

import { BarChart3 } from 'lucide-react';
import { useCineHub } from '@/components/providers/CineHubProvider';
import type { IntervalPollChoice, IntervalVote } from '@cine-hub/core';

interface IntervalPollCardProps {
  movieId: string;
  votes: IntervalVote[];
  onVoted: () => void;
}

const CHOICES: Array<{ id: IntervalPollChoice; label: string; emoji: string }> = [
  { id: 'mass', label: 'Mass', emoji: '🔥' },
  { id: 'good', label: 'Good', emoji: '👏' },
  { id: 'average', label: 'Average', emoji: '😐' },
  { id: 'boring', label: 'Boring', emoji: '😴' },
];

export function IntervalPollCard({ movieId, votes, onVoted }: IntervalPollCardProps) {
  const { repo, user } = useCineHub();
  const total = votes.length;
  const myVote = user ? votes.find((v) => v.userId === user.id)?.choice : undefined;

  const handleVote = async (choice: IntervalPollChoice) => {
    await repo.voteIntervalPoll(movieId, choice);
    onVoted();
  };

  return (
    <section aria-label="Interval Bang Poll" className="ch-card rounded-2xl p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-[var(--ch-gold)]" />
          <h3 className="text-sm font-bold">Interval Bang Poll</h3>
        </div>
        <span className="text-xs text-[var(--ch-text-muted)]">{total} votes · feeds Forecast</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {CHOICES.map((c) => {
          const count = votes.filter((v) => v.choice === c.id).length;
          const pct = total > 0 ? Math.round((count / total) * 100) : 0;
          const selected = myVote === c.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => void handleVote(c.id)}
              className={`relative overflow-hidden rounded-xl p-2.5 text-left border transition ${
                selected
                  ? 'border-amber-400 bg-[var(--ch-gold-soft)]'
                  : 'ch-elevated hover:bg-white/10'
              }`}
            >
              <div
                className="absolute inset-y-0 left-0 bg-amber-400/15 transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
              <div className="relative z-10 flex items-center justify-between text-xs font-semibold">
                <span>
                  {c.emoji} {c.label}
                </span>
                <span>{pct}%</span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
