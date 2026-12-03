'use client';

import React, { useMemo, useState } from 'react';
import { MapPin, Ticket } from 'lucide-react';
import { useCineHub } from '@/components/providers/CineHubProvider';
import type { TheatreCheckin } from '@cine-hub/core';

interface TheatreCheckinCardProps {
  movieId: string;
  checkins: TheatreCheckin[];
  onCheckedIn: () => void;
}

export function TheatreCheckinCard({
  movieId,
  checkins,
  onCheckedIn,
}: TheatreCheckinCardProps) {
  const { repo, user, setAuthModalOpen } = useCineHub();
  const [theatreName, setTheatreName] = useState('Rohini Silver Screens');
  const [city, setCity] = useState(user?.city ?? 'Chennai');
  const [showLabel, setShowLabel] = useState('4:00 AM FDFS');
  const [status, setStatus] = useState<string | null>(null);

  const grouped = useMemo(() => {
    const counts = new Map<string, { theatreName: string; city: string; count: number; latestShow: string }>();
    for (const c of checkins) {
      const key = `${c.theatreName}::${c.city}`;
      const prev = counts.get(key);
      if (prev) {
        prev.count += 1;
      } else {
        counts.set(key, {
          theatreName: c.theatreName,
          city: c.city,
          count: 1,
          latestShow: c.showLabel,
        });
      }
    }
    return Array.from(counts.values()).sort((a, b) => b.count - a.count);
  }, [checkins]);

  const handleCheckin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    if (!theatreName.trim()) return;
    await repo.checkInTheatre(movieId, theatreName, city, showLabel);
    setStatus(`Checked in at ${theatreName} (${city}) · ${showLabel}`);
    onCheckedIn();
  };

  return (
    <section aria-label="Theatre Check-in" className="ch-card rounded-2xl p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Ticket className="h-4 w-4 text-[var(--ch-gold)]" />
          <h3 className="text-sm font-bold">Theatre Check-In</h3>
        </div>
        <span className="text-[11px] text-[var(--ch-text-muted)]">
          City-level only · Zero GPS stored
        </span>
      </div>

      <form onSubmit={handleCheckin} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
        <input
          type="text"
          value={theatreName}
          onChange={(e) => setTheatreName(e.target.value)}
          placeholder="Theatre name"
          className="rounded-xl ch-elevated px-3 py-2 text-xs sm:col-span-2"
          required
        />
        <select
          value={city}
          onChange={(e) => setCity(e.target.value)}
          aria-label="City"
          className="rounded-xl ch-elevated px-3 py-2 text-xs"
        >
          <option value="Chennai">Chennai</option>
          <option value="Madurai">Madurai</option>
          <option value="Coimbatore">Coimbatore</option>
          <option value="Trichy">Trichy</option>
          <option value="Salem">Salem</option>
        </select>
        <div className="flex gap-2">
          <select
            value={showLabel}
            onChange={(e) => setShowLabel(e.target.value)}
            aria-label="Show timing"
            className="rounded-xl ch-elevated px-2.5 py-2 text-xs flex-1"
          >
            <option value="4:00 AM FDFS">4:00 AM FDFS</option>
            <option value="7:30 AM Morning">7:30 AM Morning</option>
            <option value="11:30 AM Matinee">11:30 AM Matinee</option>
            <option value="6:30 PM Evening">6:30 PM Evening</option>
          </select>
          <button
            type="submit"
            className="px-3 py-2 rounded-xl bg-[var(--ch-gold)] text-black text-xs font-bold shrink-0"
          >
            Check In
          </button>
        </div>
      </form>

      {status && <p className="text-xs text-emerald-400">{status}</p>}

      {grouped.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1">
          {grouped.map((g) => (
            <div
              key={`${g.theatreName}-${g.city}`}
              className="ch-elevated rounded-xl px-3 py-1.5 text-xs flex items-center gap-1.5"
            >
              <MapPin className="h-3.5 w-3.5 text-[var(--ch-gold)]" />
              <span className="font-semibold">{g.theatreName}</span>
              <span className="text-[var(--ch-text-muted)]">({g.city})</span>
              <span className="rounded-full bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                {g.count} fans
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
