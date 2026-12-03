'use client';

import { useCallback, useEffect, useState } from 'react';
import { Award, Copy, Share2, Shield, Trophy, UserPlus, Users } from 'lucide-react';
import { useCineHub } from '@/components/providers/CineHubProvider';
import type { FanClub, InviteRecord } from '@cine-hub/core';

export default function FanClubsPage() {
  const { repo, user, setAuthModalOpen, refreshSession } = useCineHub();
  const [clubs, setClubs] = useState<FanClub[]>([]);
  const [invites, setInvites] = useState<InviteRecord[]>([]);
  const [selectedClubId, setSelectedClubId] = useState<string>('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [c, inv] = await Promise.all([repo.listFanClubs(), repo.listInvites()]);
    setClubs(c);
    setInvites(inv);
    if (!selectedClubId && c[0]) setSelectedClubId(c[0].id);
  }, [repo, selectedClubId]);

  useEffect(() => {
    let active = true;
    async function init() {
      const [c, inv] = await Promise.all([repo.listFanClubs(), repo.listInvites()]);
      if (!active) return;
      setClubs(c);
      setInvites(inv);
      if (c[0]) setSelectedClubId((prev) => prev || c[0].id);
    }
    void init();
    return () => {
      active = false;
    };
  }, [repo]);

  const handleJoin = async (clubId: string) => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    const updated = await repo.joinFanClub(clubId);
    if (updated) {
      setFeedback(`Joined ${updated.name}! Peace Maker badge progress updated.`);
      await refreshSession();
      await load();
    }
  };

  const handleTogglePeace = async (clubId: string) => {
    await repo.toggleClubPeaceMode(clubId);
    await load();
  };

  const handleCreateInvite = async () => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    const inv = await repo.createInvite(selectedClubId || undefined);
    setFeedback(`Created invite code ${inv.code}! Share it with your FDFS gang.`);
    await load();
  };

  const handleSimulateJoin = async (code: string) => {
    const res = await repo.redeemInvite(code);
    if (res) {
      setFeedback(`1 new fan joined via ${res.code}! Referral counter +1 & +15 pts.`);
      await refreshSession();
      await load();
    }
  };

  const copyInviteLink = async (code: string) => {
    const url =
      typeof window !== 'undefined'
        ? `${window.location.origin}/?invite=${code}`
        : `https://cinehub.local/?invite=${code}`;
    await navigator.clipboard?.writeText(url);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const shareWhatsAppInvite = (code: string, clubName?: string) => {
    const url =
      typeof window !== 'undefined'
        ? `${window.location.origin}/?invite=${code}`
        : `https://cinehub.local/?invite=${code}`;
    const text = encodeURIComponent(
      `🔥 Join ${clubName ?? 'my Cine Hub FDFS squad'} on Cine Hub for spoiler-shielded Pongal & FDFS reactions! Invite code: ${code} → ${url}`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-6">
      <section className="ch-card rounded-2xl p-5 space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
          <Shield className="h-3.5 w-3.5" />
          Peace Mode & Pongal Referral Leaderboard
        </div>
        <h1 className="ch-display text-2xl font-bold">Tamil Cinema Fan Clubs</h1>
        <p className="text-sm text-[var(--ch-text-muted)]">
          Friendly banter welcome; personal abuse auto-hidden in Peace Mode. Invite your theatre crew to unlock badges (no cash, pure pride).
        </p>
      </section>

      {feedback && (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/30 p-3 text-xs text-emerald-300">
          {feedback}
        </div>
      )}

      {/* Leaderboard & Clubs */}
      <section className="space-y-3">
        <h2 className="text-sm font-bold flex items-center gap-2">
          <Trophy className="h-4 w-4 text-[var(--ch-gold)]" />
          Most Invited Fan Clubs Leaderboard
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {clubs.map((club, index) => (
            <div key={club.id} className="ch-card rounded-2xl p-4 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[var(--ch-gold-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--ch-gold)]">
                    #{index + 1} · {club.inviteCount} invites
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleTogglePeace(club.id)}
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                      club.peaceMode
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                        : 'ch-elevated text-[var(--ch-text-muted)]'
                    }`}
                  >
                    {club.peaceMode ? '🕊️ Peace Mode ON' : 'Peace Mode OFF'}
                  </button>
                </div>

                <div>
                  <p className="text-xs text-[var(--ch-gold)]">{club.tamilName}</p>
                  <h3 className="text-base font-bold">{club.name}</h3>
                  <p className="text-xs text-[var(--ch-text-muted)] mt-1">{club.tagline}</p>
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-[var(--ch-border)]">
                <div className="flex items-center justify-between text-xs text-[var(--ch-text-muted)]">
                  <span className="flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" />
                    {club.memberCount} members
                  </span>
                  <span>{club.city}</span>
                </div>
                <button
                  type="button"
                  onClick={() => void handleJoin(club.id)}
                  className="w-full py-2 rounded-xl bg-[var(--ch-gold)] text-black text-xs font-bold hover:opacity-90"
                >
                  Join Club
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Invite Loop Generator */}
      <section className="ch-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold flex items-center gap-2">
              <UserPlus className="h-4 w-4 text-[var(--ch-gold)]" />
              Invite Friends for Pongal & FDFS
            </h2>
            <p className="text-xs text-[var(--ch-text-muted)]">
              Generate a unique link, share on WhatsApp, and track conversions for Early Bird rewards.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedClubId}
              onChange={(e) => setSelectedClubId(e.target.value)}
              aria-label="Select fan club for invite"
              className="rounded-xl ch-elevated px-3 py-2 text-xs"
            >
              {clubs.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => void handleCreateInvite()}
              className="px-4 py-2 rounded-xl bg-[var(--ch-gold)] text-black text-xs font-bold"
            >
              Create Invite Link
            </button>
          </div>
        </div>

        <div className="space-y-2">
          {invites.map((inv) => {
            const club = clubs.find((c) => c.id === inv.clubId);
            return (
              <div
                key={inv.id}
                className="ch-elevated rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-[var(--ch-gold)]">{inv.code}</span>
                    {club && <span className="text-[var(--ch-text-muted)]">· {club.name}</span>}
                  </div>
                  <p className="text-[var(--ch-text-muted)] mt-0.5">
                    <Award className="inline h-3 w-3 mr-1" />
                    {inv.conversions} friends joined ({inv.clicks} clicks)
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void copyInviteLink(inv.code)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15"
                  >
                    <Copy className="h-3 w-3" />
                    {copiedCode === inv.code ? 'Copied!' : 'Copy Link'}
                  </button>
                  <button
                    type="button"
                    onClick={() => shareWhatsAppInvite(inv.code, club?.name)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold"
                  >
                    <Share2 className="h-3 w-3" />
                    WhatsApp Card
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleSimulateJoin(inv.code)}
                    className="px-2.5 py-1.5 rounded-lg border border-amber-500/40 text-[var(--ch-gold)]"
                  >
                    +1 Demo Join
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
