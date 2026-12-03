'use client';

import React, { useState } from 'react';
import { AlertTriangle, Eye, Flag, Lock, MessageSquare, Send, ShieldAlert, Sparkles } from 'lucide-react';
import { canRevealLivePost, type LivePost, type LiveReply, type ReactionEmojiType } from '@cine-hub/core';
import { useCineHub } from '@/components/providers/CineHubProvider';

const REACTIONS: Array<{ key: ReactionEmojiType; label: string; emoji: string }> = [
  { key: 'mass', label: 'Mass', emoji: '🔥' },
  { key: 'goosebumps', label: 'Goosebumps', emoji: '⚡' },
  { key: 'emotional', label: 'Emotional', emoji: '🥹' },
  { key: 'boring', label: 'Boring', emoji: '😴' },
  { key: 'mokkai', label: 'Mokkai', emoji: '🫠' },
];

export function ReactionCard({
  post,
  hasWatched,
  onUnlockWatched,
  onUpdated,
}: {
  post: LivePost;
  hasWatched: boolean;
  onUnlockWatched: () => void;
  onUpdated: () => void;
}) {
  const { repo, user, t, setAuthModalOpen } = useCineHub();
  const [revealSoftened, setRevealSoftened] = useState(false);
  const [repliesOpen, setRepliesOpen] = useState(false);
  const [replies, setReplies] = useState<LiveReply[]>([]);
  const [replyText, setReplyText] = useState('');
  const [reportMode, setReportMode] = useState<'report' | 'appeal' | null>(null);
  const [reportReason, setReportReason] = useState('');
  const [reportStatus, setReportStatus] = useState<string | null>(null);

  const isAuthor = user?.id === post.userId;
  const isModerator = user?.role === 'moderator';

  if (post.moderation.action === 'hide' && !isAuthor && !isModerator) return null;

  const canSeeText = canRevealLivePost(post, hasWatched, user?.id);
  const isSoftenedCollapsed = post.moderation.action === 'soften' && !revealSoftened;
  const myReactions = user ? post.userReactions[user.id] ?? [] : [];

  return (
    <article className="ch-card rounded-2xl p-4 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <span className="text-sm font-semibold">{post.authorName}</span>
          <span className="text-xs text-[var(--ch-text-muted)] ml-1.5">@{post.authorHandle}</span>
          <div className="text-[11px] text-[var(--ch-text-muted)]">
            {t.phases[post.phase]} · #{post.momentTag.replace('_', ' ')}
          </div>
        </div>
        {post.effectiveSpoilerTag === 'contains_spoilers' ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-[10px] font-semibold text-amber-300">
            <AlertTriangle className="h-3 w-3" /> {post.autoRetaggedSpoiler ? 'Auto-tagged Spoiler' : 'Contains Spoilers'}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
            <Sparkles className="h-3 w-3" /> Spoiler-Free
          </span>
        )}
      </div>

      {post.moderation.action === 'hide' && (
        <div className="rounded-xl bg-red-500/10 border border-red-500/30 p-3 text-xs">
          <p className="font-semibold text-red-300 flex items-center gap-1.5">
            <ShieldAlert className="h-4 w-4" /> Hidden by Moderation
          </p>
          <p className="text-[var(--ch-text-muted)]">{post.moderation.reason}</p>
        </div>
      )}

      {isSoftenedCollapsed ? (
        <div className="ch-elevated rounded-xl p-3 flex items-center justify-between gap-2 text-xs">
          <span className="text-amber-300">Collapsed for mild fan-war heat</span>
          <button type="button" onClick={() => setRevealSoftened(true)} className="px-3 py-1 rounded-lg bg-white/10 font-semibold">
            Show anyway
          </button>
        </div>
      ) : (
        <div className="relative">
          <p className={`text-sm leading-relaxed ${canSeeText ? 'spoiler-revealed' : 'spoiler-blurred pointer-events-none'}`}>
            {post.text}
          </p>
          {!canSeeText && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-xl bg-black/55 p-3 text-center">
              <p className="text-xs font-semibold text-white flex items-center gap-1">
                <Lock className="h-3.5 w-3.5 text-[var(--ch-gold)]" /> Tap &ldquo;I&apos;ve watched it&rdquo; to reveal
              </p>
              <button type="button" onClick={onUnlockWatched} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--ch-gold)] text-black text-xs font-bold">
                <Eye className="h-3.5 w-3.5" /> Mark as watched
              </button>
            </div>
          )}
        </div>
      )}

      <div className="pt-2 border-t border-[var(--ch-border)] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {REACTIONS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => void repo.toggleLiveReaction(post.id, item.key).then(onUpdated)}
              className={`px-2.5 py-1 rounded-full text-xs border ${
                myReactions.includes(item.key)
                  ? 'bg-[var(--ch-gold-soft)] border-amber-500/50 text-[var(--ch-gold)] font-semibold'
                  : 'ch-elevated text-[var(--ch-text-muted)]'
              }`}
            >
              {item.emoji} {item.label} {post.reactions[item.key] ?? 0}
            </button>
          ))}
        </div>

        <div className="flex gap-2 text-xs text-[var(--ch-text-muted)]">
          <button
            type="button"
            onClick={async () => {
              if (!repliesOpen) setReplies(await repo.listLiveReplies(post.id));
              setRepliesOpen((o) => !o);
            }}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-white/5"
          >
            <MessageSquare className="h-3.5 w-3.5" /> Replies
          </button>
          <button
            type="button"
            onClick={() => setReportMode((p) => (p ? null : isAuthor && post.moderation.action !== 'allow' ? 'appeal' : 'report'))}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-white/5"
          >
            <Flag className="h-3.5 w-3.5" /> {isAuthor && post.moderation.action !== 'allow' ? 'Appeal' : 'Report'}
          </button>
        </div>
      </div>

      {reportStatus && <p className="text-xs text-emerald-400">{reportStatus}</p>}

      {reportMode && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!user) return setAuthModalOpen(true);
            await repo.submitReportOrAppeal({
              targetType: 'post',
              targetId: post.id,
              movieId: post.movieId,
              kind: reportMode,
              reason: reportReason,
            });
            setReportReason('');
            setReportMode(null);
            setReportStatus('Submitted for moderator review.');
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            placeholder="Reason..."
            className="flex-1 rounded-lg ch-elevated px-3 py-1.5 text-xs"
            required
          />
          <button type="submit" className="px-3 py-1.5 rounded-lg bg-[var(--ch-gold)] text-black text-xs font-bold">
            Send
          </button>
        </form>
      )}

      {repliesOpen && (
        <div className="pt-2 space-y-2 border-t border-[var(--ch-border)]">
          {replies.map((r) => (
            <div key={r.id} className="ch-elevated rounded-xl px-3 py-2 text-xs">
              <strong>{r.authorName}:</strong> {r.text}
            </div>
          ))}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!user) return setAuthModalOpen(true);
              if (!replyText.trim()) return;
              await repo.createLiveReply(post.id, post.movieId, replyText);
              setReplyText('');
              setReplies(await repo.listLiveReplies(post.id));
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Reply..."
              className="flex-1 rounded-xl ch-elevated px-3 py-1.5 text-xs"
            />
            <button type="submit" className="px-3 py-1.5 rounded-xl bg-[var(--ch-gold)] text-black text-xs font-bold">
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}
    </article>
  );
}
