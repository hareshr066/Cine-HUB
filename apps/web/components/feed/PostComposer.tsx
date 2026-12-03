'use client';

import React, { useMemo, useState } from 'react';
import { AlertTriangle, Send, ShieldCheck, Star } from 'lucide-react';
import { detectSpoiler, moderateText, type MomentTag, type ShowPhase, type SpoilerTag } from '@cine-hub/core';
import { useCineHub } from '@/components/providers/CineHubProvider';

interface PostComposerProps {
  movieId: string;
  onPosted: () => void;
}

const PHASES: ShowPhase[] = ['before_show', 'intro', 'interval', 'post_interval', 'climax', 'after_show'];
const MOMENTS: MomentTag[] = ['intro', 'interval_block', 'climax', 'bgm', 'comedy', 'general'];

export function PostComposer({ movieId, onPosted }: PostComposerProps) {
  const { repo, user, t, setAuthModalOpen } = useCineHub();
  const [text, setText] = useState('');
  const [phase, setPhase] = useState<ShowPhase>('interval');
  const [momentTag, setMomentTag] = useState<MomentTag>('general');
  const [spoilerTag, setSpoilerTag] = useState<SpoilerTag>('spoiler_free');
  const [starRating, setStarRating] = useState<number>(5);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'warn' | 'err'; msg: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const liveSpoilerHint = useMemo(() => {
    if (spoilerTag === 'contains_spoilers' || !text.trim()) return null;
    const check = detectSpoiler(text);
    return check.hasSpoilerSignal ? check.reason : null;
  }, [text, spoilerTag]);

  const liveModerationHint = useMemo(() => {
    if (!text.trim()) return null;
    const decision = moderateText(text);
    return decision.action === 'allow' ? null : decision;
  }, [text]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    if (!text.trim()) return;
    setSubmitting(true);
    try {
      const res = await repo.createLivePost({
        movieId,
        phase,
        momentTag,
        authorSpoilerTag: spoilerTag,
        text,
        starRating,
      });

      if (res.blocked) {
        setFeedback({ type: 'err', msg: res.message });
      } else {
        setText('');
        setFeedback({ type: res.post?.moderation.action === 'allow' ? 'ok' : 'warn', msg: res.message });
        onPosted();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="ch-card rounded-2xl p-4 space-y-3" aria-label="Post reaction">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-bold">Share First-Day Reaction</h2>
        {!user && (
          <button type="button" onClick={() => setAuthModalOpen(true)} className="text-xs font-semibold text-[var(--ch-gold)] underline">
            Sign in to post
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <select value={phase} onChange={(e) => setPhase(e.target.value as ShowPhase)} className="rounded-xl ch-elevated px-3 py-2 text-xs">
            {PHASES.map((p) => (
              <option key={p} value={p}>{t.phases[p]}</option>
            ))}
          </select>
          <select value={momentTag} onChange={(e) => setMomentTag(e.target.value as MomentTag)} className="rounded-xl ch-elevated px-3 py-2 text-xs">
            {MOMENTS.map((m) => (
              <option key={m} value={m}>#{m.replace('_', ' ')}</option>
            ))}
          </select>
          <div className="flex items-center gap-1 h-[34px]">
            {[1, 2, 3, 4, 5].map((s) => (
              <button key={s} type="button" onClick={() => setStarRating(s)} className="p-1">
                <Star className={`h-4 w-4 ${s <= starRating ? 'fill-amber-400 text-amber-400' : 'text-[var(--ch-text-muted)]'}`} />
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setSpoilerTag('spoiler_free')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
              spoilerTag === 'spoiler_free' ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300' : 'ch-elevated text-[var(--ch-text-muted)]'
            }`}
          >
            ✓ Spoiler-Free
          </button>
          <button
            type="button"
            onClick={() => setSpoilerTag('contains_spoilers')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
              spoilerTag === 'contains_spoilers' ? 'bg-amber-500/20 border-amber-500/50 text-amber-300' : 'ch-elevated text-[var(--ch-text-muted)]'
            }`}
          >
            ⚠️ Contains Spoilers
          </button>
        </div>

        <textarea
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Share your FDFS reaction (Tamil, English, or Tanglish)..."
          className="w-full rounded-xl ch-elevated p-3 text-sm"
          maxLength={600}
        />

        {liveSpoilerHint && (
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-2.5 text-xs text-amber-300 flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>Spoiler Shield will auto-tag this post as Contains Spoilers.</span>
          </div>
        )}

        {liveModerationHint && (
          <div className="rounded-xl bg-red-500/10 border border-red-500/30 p-2.5 text-xs text-red-300 flex items-start gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{liveModerationHint.reason}</span>
          </div>
        )}

        {feedback && <p className="text-xs text-amber-300">{feedback.msg}</p>}

        <div className="flex justify-end">
          <button type="submit" disabled={submitting || !text.trim()} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--ch-gold)] text-black text-xs font-bold disabled:opacity-50">
            <Send className="h-3.5 w-3.5" /> {submitting ? 'Checking...' : 'Post Reaction'}
          </button>
        </div>
      </form>
    </section>
  );
}
