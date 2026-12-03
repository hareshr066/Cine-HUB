'use client';

import { useState } from 'react';
import { Download, Share2, Star, X } from 'lucide-react';
import type { Movie, VerdictForecast } from '@cine-hub/core';

interface ShareCardModalProps {
  movie: Movie;
  forecast: VerdictForecast;
  onClose: () => void;
}

export function ShareCardModal({ movie, forecast, onClose }: ShareCardModalProps) {
  const [oneLiner, setOneLiner] = useState(
    'Pure theatre celebration! Interval block & BGM worth the 4AM FDFS.'
  );
  const [stars, setStars] = useState(5);
  const [copied, setCopied] = useState(false);

  const downloadPngCard = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1080;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 1080, 1080);
    grad.addColorStop(0, movie.posterTheme.primary);
    grad.addColorStop(0.65, movie.posterTheme.secondary);
    grad.addColorStop(1, '#08090d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1080);

    // Gold border frame
    ctx.strokeStyle = '#f5b942';
    ctx.lineWidth = 8;
    ctx.strokeRect(42, 42, 996, 996);

    ctx.fillStyle = '#f5b942';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('CINE HUB · SPOILER-FREE FDFS REVIEW', 92, 130);

    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 42px sans-serif';
    ctx.fillText(movie.tamilTitle, 92, 240);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 74px sans-serif';
    ctx.fillText(movie.title, 92, 325);

    ctx.fillStyle = '#f5b942';
    ctx.font = 'bold 64px sans-serif';
    ctx.fillText(`${'★'.repeat(stars)}${'☆'.repeat(5 - stars)}`, 92, 430);

    // Word wrap one-liner
    ctx.fillStyle = '#f3f4f6';
    ctx.font = '44px sans-serif';
    const words = oneLiner.split(' ');
    let line = '';
    let y = 540;
    for (const word of words) {
      const test = `${line}${word} `;
      if (ctx.measureText(test).width > 880) {
        ctx.fillText(line.trim(), 92, y);
        line = `${word} `;
        y += 64;
      } else {
        line = test;
      }
    }
    if (line.trim()) ctx.fillText(line.trim(), 92, y);

    ctx.fillStyle = '#9ca3af';
    ctx.font = '30px sans-serif';
    ctx.fillText(
      `Early Fan Forecast: ${forecast.verdict} (${forecast.confidence}% conf.) · Not official`,
      92,
      960
    );

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `${movie.slug}-cinehub-review.png`;
    a.click();
  };

  const shareWhatsApp = () => {
    const msg = encodeURIComponent(
      `🎬 ${movie.title} (${movie.tamilTitle}) — ${'★'.repeat(stars)}\n"${oneLiner}"\nEarly Fan Forecast: ${forecast.verdict} (${forecast.confidence}%)\nSpoiler-free FDFS feed on Cine Hub!`
    );
    window.open(`https://wa.me/?text=${msg}`, '_blank', 'noopener,noreferrer');
  };

  const copyText = async () => {
    await navigator.clipboard?.writeText(
      `${movie.title} (${'★'.repeat(stars)}) — "${oneLiner}" #CineHub #FDFS`
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Spoiler-free review share card"
    >
      <div className="ch-card rounded-2xl max-w-md w-full p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold">Share Spoiler-Free Card</h2>
          <button type="button" onClick={onClose} aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Live Preview */}
        <div
          className="rounded-2xl p-5 border border-amber-400/50 space-y-3 text-white"
          style={{
            background: `linear-gradient(145deg, ${movie.posterTheme.primary}, ${movie.posterTheme.secondary}, #08090d)`,
          }}
        >
          <p className="text-[10px] font-bold tracking-widest text-amber-300 uppercase">
            Cine Hub · Spoiler-Free Review
          </p>
          <div>
            <p className="text-xs text-amber-200">{movie.tamilTitle}</p>
            <h3 className="ch-display text-2xl font-bold">{movie.title}</h3>
          </div>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((s) => (
              <button key={s} type="button" onClick={() => setStars(s)} aria-label={`${s} stars`}>
                <Star
                  className={`h-5 w-5 ${
                    s <= stars ? 'fill-amber-400 text-amber-400' : 'text-white/30'
                  }`}
                />
              </button>
            ))}
          </div>
          <p className="text-sm leading-relaxed">“{oneLiner}”</p>
          <p className="text-[10px] text-zinc-300 pt-2 border-t border-white/15">
            Forecast: {forecast.verdict} ({forecast.confidence}%) · Early fan forecast, not official
          </p>
        </div>

        <input
          type="text"
          value={oneLiner}
          onChange={(e) => setOneLiner(e.target.value)}
          maxLength={140}
          placeholder="Your spoiler-free one-liner (max 140 chars)..."
          className="w-full rounded-xl ch-elevated px-3 py-2 text-xs"
        />

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={downloadPngCard}
            className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[var(--ch-gold)] text-black text-xs font-bold"
          >
            <Download className="h-3.5 w-3.5" />
            Save PNG
          </button>
          <button
            type="button"
            onClick={shareWhatsApp}
            className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold"
          >
            <Share2 className="h-3.5 w-3.5" />
            WhatsApp
          </button>
          <button
            type="button"
            onClick={() => void copyText()}
            className="py-2 rounded-xl ch-elevated text-xs font-semibold"
          >
            {copied ? 'Copied!' : 'Copy Text'}
          </button>
        </div>
      </div>
    </div>
  );
}
