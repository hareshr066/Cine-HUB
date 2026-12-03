'use client';

import { useEffect, useState } from 'react';
import { Clock, Flame } from 'lucide-react';

interface CountdownTimerProps {
  releaseDate: string;
  isLiveFdfs: boolean;
}

function formatRemaining(targetMs: number, nowMs: number): string {
  const diff = targetMs - nowMs;
  if (diff <= 0) return 'In Theatres Now';
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  if (days > 0) return `${days}d ${hours}h to FDFS`;
  return `${hours}h ${mins}m to FDFS`;
}

export function CountdownTimer({ releaseDate, isLiveFdfs }: CountdownTimerProps) {
  const targetMs = new Date(releaseDate).getTime();
  const [countdown, setCountdown] = useState<string>(() =>
    formatRemaining(targetMs, new Date('2026-12-03T12:00:00+05:30').getTime())
  );

  useEffect(() => {
    if (isLiveFdfs) return;
    const update = () => setCountdown(formatRemaining(targetMs, Date.now()));
    const timer = setTimeout(update, 0);
    const id = setInterval(update, 60_000);
    return () => {
      clearTimeout(timer);
      clearInterval(id);
    };
  }, [targetMs, isLiveFdfs]);

  if (isLiveFdfs) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/15 px-2.5 py-1 text-xs font-semibold text-red-400 border border-red-500/30">
        <Flame className="h-3.5 w-3.5" aria-hidden="true" />
        FDFS Streaming Live
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-400 border border-amber-500/30">
      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
      {countdown}
    </span>
  );
}
