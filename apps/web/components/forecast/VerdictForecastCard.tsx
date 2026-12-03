'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, Info, TrendingUp } from 'lucide-react';
import { useCineHub } from '@/components/providers/CineHubProvider';
import type { ForecastSnapshot, VerdictForecast } from '@cine-hub/core';

interface VerdictForecastCardProps {
  forecast: VerdictForecast;
  history: ForecastSnapshot[];
}

const VERDICT_STYLE: Record<VerdictForecast['verdict'], string> = {
  Blockbuster: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  Hit: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  Average: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
  Flop: 'bg-red-500/20 text-red-300 border-red-500/40',
};

export function VerdictForecastCard({ forecast, history }: VerdictForecastCardProps) {
  const { t } = useCineHub();
  const [showWhy, setShowWhy] = useState(true);

  const activePhases = forecast.phaseTrend.filter((p) => p.count > 0);
  const maxTrendScore = 100;

  return (
    <section
      aria-label="Verdict Forecast"
      className="ch-card rounded-2xl p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-[var(--ch-gold)]" aria-hidden="true" />
            <h2 className="text-base font-bold">Verdict Forecast</h2>
          </div>
          <p className="text-[11px] font-medium text-amber-400/90 flex items-center gap-1 mt-0.5">
            <Info className="h-3.5 w-3.5 shrink-0" />
            <span>{forecast.disclaimer}</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`px-3.5 py-1.5 rounded-xl border text-sm font-extrabold tracking-wide ${
              VERDICT_STYLE[forecast.verdict]
            }`}
          >
            {forecast.verdict}
          </span>
          <span className="ch-elevated px-3 py-1.5 rounded-xl text-xs font-semibold">
            {forecast.score}/100
          </span>
        </div>
      </div>

      {/* Animated Confidence Meter */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-[var(--ch-text-muted)]">
            Confidence ({forecast.sampleSize} signals)
          </span>
          <span className="font-bold text-[var(--ch-gold)]">{forecast.confidence}%</span>
        </div>
        <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all duration-700"
            style={{ width: `${forecast.confidence}%` }}
          />
        </div>
      </div>

      {/* Show-Phase Sentiment Timeline Chart */}
      <div className="ch-elevated rounded-xl p-3 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold">Show-Phase Sentiment Timeline</span>
          <span className="text-[11px] text-[var(--ch-text-muted)]">
            {history.length} snapshots recorded
          </span>
        </div>

        {activePhases.length === 0 ? (
          <p className="text-xs text-[var(--ch-text-muted)]">
            Waiting for phase reactions to plot sentiment trend.
          </p>
        ) : (
          <div className="grid grid-cols-6 gap-2 items-end h-28 pt-2">
            {forecast.phaseTrend.map((pt) => {
              const heightPct = pt.count > 0 ? Math.max(12, Math.round((pt.avgScore / maxTrendScore) * 100)) : 6;
              return (
                <div key={pt.phase} className="flex flex-col items-center gap-1 h-full justify-end">
                  <span className="text-[10px] font-semibold">
                    {pt.count > 0 ? `${pt.avgScore}` : '—'}
                  </span>
                  <div className="w-full max-w-[38px] bg-white/5 rounded-t-lg h-16 flex items-end overflow-hidden">
                    <div
                      className={`w-full rounded-t-lg transition-all duration-500 ${
                        pt.count === 0
                          ? 'bg-white/10'
                          : pt.avgScore >= 70
                            ? 'bg-emerald-400'
                            : pt.avgScore >= 50
                              ? 'bg-amber-400'
                              : 'bg-red-400'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-[var(--ch-text-muted)] text-center leading-tight">
                    {t.phases[pt.phase].split(' ')[0]}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Why This Verdict Explanation */}
      <div className="border-t border-[var(--ch-border)] pt-3">
        <button
          type="button"
          onClick={() => setShowWhy((s) => !s)}
          className="w-full flex items-center justify-between text-xs font-bold"
        >
          <span>Why this verdict?</span>
          {showWhy ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>

        {showWhy && (
          <div className="mt-2.5 space-y-2 text-xs text-[var(--ch-text-muted)]">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="ch-elevated rounded-lg p-2">
                <span className="block text-[10px]">Reaction Score</span>
                <span className="font-bold text-[var(--ch-text)]">{forecast.breakdown.reactionScore}/100</span>
              </div>
              <div className="ch-elevated rounded-lg p-2">
                <span className="block text-[10px]">Interval Poll</span>
                <span className="font-bold text-[var(--ch-text)]">{forecast.breakdown.intervalPollScore}/100</span>
              </div>
              <div className="ch-elevated rounded-lg p-2">
                <span className="block text-[10px]">Star Ratings</span>
                <span className="font-bold text-[var(--ch-text)]">{forecast.breakdown.ratingScore}/100</span>
              </div>
              <div className="ch-elevated rounded-lg p-2">
                <span className="block text-[10px]">Phase Momentum</span>
                <span className="font-bold text-[var(--ch-text)]">
                  {forecast.breakdown.phaseMomentum >= 0
                    ? `+${forecast.breakdown.phaseMomentum}`
                    : forecast.breakdown.phaseMomentum}
                </span>
              </div>
            </div>
            <ul className="list-disc pl-4 space-y-1">
              {forecast.explanation.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
