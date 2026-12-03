import { ShieldCheck, Lock, Scale, EyeOff } from 'lucide-react';

export default function GuidelinesPage() {
  return (
    <div className="space-y-6 max-w-3xl">
      <section className="ch-card rounded-2xl p-6 space-y-2">
        <h1 className="ch-display text-2xl font-bold">
          Community Guidelines, Safety & Privacy
        </h1>
        <p className="text-sm text-[var(--ch-text-muted)]">
          Cine Hub is built to preserve First-Day-First-Show excitement while keeping Tamil cinema discussions safe, legal, and spoiler-free.
        </p>
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="ch-card rounded-2xl p-5 space-y-2">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <EyeOff className="h-4 w-4 text-[var(--ch-gold)]" />
            Spoiler Shield Rules
          </h2>
          <p className="text-xs text-[var(--ch-text-muted)] leading-relaxed">
            Declare honestly whether your reaction contains plot twists, cameos, or endings. Posts marked Spoiler-Free are automatically double-checked and re-tagged if plot details are detected.
          </p>
        </div>

        <div className="ch-card rounded-2xl p-5 space-y-2">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[var(--ch-gold)]" />
            Passionate Hype vs Abuse
          </h2>
          <p className="text-xs text-[var(--ch-text-muted)] leading-relaxed">
            Tamil, English, and Tanglish excitement (like “semma mass”, “verithanam”, “kolaveri BGM”) is always welcome. Personal abuse, slurs, threats, and piracy/camrip links are hidden or blocked with a clear explanation—never silent shadow-bans.
          </p>
        </div>

        <div className="ch-card rounded-2xl p-5 space-y-2">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <Lock className="h-4 w-4 text-[var(--ch-gold)]" />
            Minimal Data & Zero GPS
          </h2>
          <p className="text-xs text-[var(--ch-text-muted)] leading-relaxed">
            Theatre check-ins store only theatre name, show label, and city—never precise GPS coordinates. No copyrighted posters, leaked clips, or pirated streams are permitted.
          </p>
        </div>

        <div className="ch-card rounded-2xl p-5 space-y-2">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <Scale className="h-4 w-4 text-[var(--ch-gold)]" />
            Forecasts & Appeals
          </h2>
          <p className="text-xs text-[var(--ch-text-muted)] leading-relaxed">
            Every Verdict Forecast is clearly labeled “Early fan forecast, not an official result.” If moderation misclassifies harmless Tanglish banter, you can submit a one-click appeal in the Moderator Desk.
          </p>
        </div>
      </div>
    </div>
  );
}
