'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertOctagon, BookOpen, Check, HelpCircle, Plus, ShieldAlert, Trash2, X } from 'lucide-react';
import {
  moderateText,
  type BrigadeAlert,
  type DailyPuzzle,
  type LexiconEntry,
  type LivePost,
  type Movie,
  type Quest,
  type QuizQuestion,
  type ReportAppeal,
} from '@cine-hub/core';
import { useCineHub } from '@/components/providers/CineHubProvider';

export default function AdminDashboardPage() {
  const { repo, user, signInDemo } = useCineHub();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [posts, setPosts] = useState<LivePost[]>([]);
  const [reports, setReports] = useState<ReportAppeal[]>([]);
  const [lexicon, setLexicon] = useState<LexiconEntry[]>([]);
  const [brigades, setBrigades] = useState<BrigadeAlert[]>([]);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [puzzles, setPuzzles] = useState<DailyPuzzle[]>([]);
  const [quests, setQuests] = useState<Quest[]>([]);

  const [newTerm, setNewTerm] = useState('');
  const [newCategory, setNewCategory] = useState<LexiconEntry['category']>('banter');
  const [newSeverity, setNewSeverity] = useState<LexiconEntry['severity']>('soften');
  const [newNote, setNewNote] = useState('');
  const [testPhrase, setTestPhrase] = useState('Anirudh BGM semmma kolaveri vibe!');

  const [quizPrompt, setQuizPrompt] = useState('');
  const [quizAnswer, setQuizAnswer] = useState('');

  const load = useCallback(async () => {
    const [m, p, r, l, b, qs, pz, qst] = await Promise.all([
      repo.listMovies(),
      repo.listAllLivePosts(),
      repo.listReportsAndAppeals(),
      repo.listLexicon(),
      repo.listBrigadeAlerts(),
      repo.listQuizQuestions(),
      repo.listDailyPuzzles(),
      repo.listQuests(),
    ]);
    setMovies(m);
    setPosts(p);
    setReports(r);
    setLexicon(l);
    setBrigades(b);
    setQuestions(qs);
    setPuzzles(pz);
    setQuests(qst);
  }, [repo]);

  useEffect(() => {
    let active = true;
    async function init() {
      const [m, p, r, l, b, qs, pz, qst] = await Promise.all([
        repo.listMovies(),
        repo.listAllLivePosts(),
        repo.listReportsAndAppeals(),
        repo.listLexicon(),
        repo.listBrigadeAlerts(),
        repo.listQuizQuestions(),
        repo.listDailyPuzzles(),
        repo.listQuests(),
      ]);
      if (!active) return;
      setMovies(m);
      setPosts(p);
      setReports(r);
      setLexicon(l);
      setBrigades(b);
      setQuestions(qs);
      setPuzzles(pz);
      setQuests(qst);
    }
    void init();
    return () => {
      active = false;
    };
  }, [repo]);

  const flaggedPosts = useMemo(
    () => posts.filter((p) => p.moderation.action !== 'allow' || p.autoRetaggedSpoiler),
    [posts]
  );

  const movieStats = useMemo(() => {
    return movies.slice(0, 6).map((m) => {
      const mPosts = posts.filter((p) => p.movieId === m.id);
      return {
        movie: m,
        total: mPosts.length,
        softened: mPosts.filter((p) => p.moderation.action === 'soften').length,
        hiddenOrBlocked: mPosts.filter(
          (p) => p.moderation.action === 'hide' || p.moderation.action === 'block'
        ).length,
        autoSpoilers: mPosts.filter((p) => p.autoRetaggedSpoiler).length,
      };
    });
  }, [movies, posts]);

  const liveTestDecision = useMemo(() => moderateText(testPhrase, lexicon), [testPhrase, lexicon]);

  const handleAddLexicon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTerm.trim()) return;
    await repo.addLexiconEntry({
      term: newTerm,
      category: newCategory,
      severity: newSeverity,
      note: newNote.trim() || `${newCategory} term`,
    });
    setNewTerm('');
    setNewNote('');
    await load();
  };

  const handleAddQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quizPrompt.trim() || !quizAnswer.trim()) return;
    await repo.addQuizQuestion({
      prompt: quizPrompt.trim(),
      options: [quizAnswer.trim(), 'Option B', 'Option C', 'Option D'],
      correctIndex: 0,
      category: 'trivia',
      difficulty: 'medium',
      eraTag: '2020s',
      explanation: `Added by admin: ${quizAnswer.trim()}`,
    });
    setQuizPrompt('');
    setQuizAnswer('');
    await load();
  };

  return (
    <div className="space-y-6">
      <section className="ch-card rounded-2xl p-5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300">
            <ShieldAlert className="h-3.5 w-3.5" />
            Demo Admin View · Role-Gated in Production (Supabase RLS)
          </div>
          {user?.role !== 'moderator' ? (
            <button
              type="button"
              onClick={() => void signInDemo('user-priya')}
              className="px-3 py-1.5 rounded-xl bg-[var(--ch-gold)] text-black text-xs font-bold"
            >
              Switch to Moderator (@priya_bgm)
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void signInDemo('user-karthik')}
              className="px-3 py-1.5 rounded-xl ch-elevated text-xs font-semibold"
            >
              Switch back to Regular Fan (@karthik_fdfs)
            </button>
          )}
        </div>
        <h1 className="ch-display text-2xl font-bold">Cine Hub Moderator &amp; Content Desk</h1>
        <p className="text-sm text-[var(--ch-text-muted)]">
          Manage flagged posts, appeals, Tanglish lexicon, brigading alerts, {questions.length} quiz questions, {puzzles.length} daily puzzles, and {quests.length} quests.
        </p>
      </section>

      {/* Per-Movie Moderation Stats */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {movieStats.map((st) => (
          <div key={st.movie.id} className="ch-card rounded-2xl p-4 space-y-2 text-xs">
            <h2 className="font-bold text-sm">{st.movie.title}</h2>
            <div className="grid grid-cols-2 gap-2 text-[var(--ch-text-muted)]">
              <div className="ch-elevated rounded-lg p-2">Total Posts: <strong>{st.total}</strong></div>
              <div className="ch-elevated rounded-lg p-2">Softened: <strong className="text-amber-300">{st.softened}</strong></div>
              <div className="ch-elevated rounded-lg p-2">Hidden/Blocked: <strong className="text-red-300">{st.hiddenOrBlocked}</strong></div>
              <div className="ch-elevated rounded-lg p-2">Auto-Spoilers: <strong className="text-sky-300">{st.autoSpoilers}</strong></div>
            </div>
          </div>
        ))}
      </section>

      {/* Brigade Alerts */}
      <section className="ch-card rounded-2xl p-5 space-y-3">
        <h2 className="text-sm font-bold flex items-center gap-2">
          <AlertOctagon className="h-4 w-4 text-red-400" />
          Fake-Account & Brigading Alerts ({brigades.length})
        </h2>
        {brigades.map((b) => (
          <div key={b.id} className="rounded-xl bg-red-500/10 border border-red-500/30 p-3 text-xs space-y-1">
            <p className="font-bold text-red-300">
              {b.accountCount} accounts posted identical text on {b.movieId} (down-weighted)
            </p>
            <p className="text-[var(--ch-text-muted)]">“{b.normalizedSnippet}”</p>
          </div>
        ))}
      </section>

      {/* Appeals Queue */}
      <section className="ch-card rounded-2xl p-5 space-y-3">
        <h2 className="text-sm font-bold">Reports & Appeals ({reports.length})</h2>
        {reports.map((r) => (
          <div key={r.id} className="ch-elevated rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div>
              <span className="font-bold uppercase mr-2">{r.kind}</span>
              <span>{r.reason}</span>
              <span className="ml-2 text-amber-300">({r.status})</span>
            </div>
            {r.status === 'pending' && (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => void repo.resolveReportOrAppeal(r.id, 'approved', 'Approved').then(load)}
                  className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-semibold inline-flex items-center gap-1"
                >
                  <Check className="h-3 w-3" /> Approve
                </button>
                <button
                  type="button"
                  onClick={() => void repo.resolveReportOrAppeal(r.id, 'rejected', 'Rejected').then(load)}
                  className="px-3 py-1 rounded-lg bg-red-600 text-white font-semibold inline-flex items-center gap-1"
                >
                  <X className="h-3 w-3" /> Reject
                </button>
              </div>
            )}
          </div>
        ))}
      </section>

      {/* Flagged Posts */}
      <section className="ch-card rounded-2xl p-5 space-y-3">
        <h2 className="text-sm font-bold">Flagged Posts Queue ({flaggedPosts.length})</h2>
        <div className="space-y-2 max-h-72 overflow-y-auto">
          {flaggedPosts.slice(0, 12).map((p) => (
            <div key={p.id} className="ch-elevated rounded-xl p-3 text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="font-semibold">@{p.authorHandle} · {p.movieId}</span>
                <span className="uppercase font-bold text-amber-300">{p.moderation.action}</span>
              </div>
              <p>{p.text}</p>
              <div className="flex gap-1.5">
                {(['allow', 'soften', 'hide', 'block'] as const).map((act) => (
                  <button
                    key={act}
                    type="button"
                    onClick={() => void repo.overridePostModeration(p.id, act).then(load)}
                    className="px-2 py-0.5 rounded border border-[var(--ch-border)] text-[10px]"
                  >
                    {act}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Quiz Question Editor & Daily Puzzle Scheduler */}
      <section className="ch-card rounded-2xl p-5 space-y-3">
        <h2 className="text-sm font-bold flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-[var(--ch-gold)]" />
          Quiz Question Editor ({questions.length} questions) & Daily Puzzles ({puzzles.length})
        </h2>
        <form onSubmit={handleAddQuiz} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <input
            type="text"
            value={quizPrompt}
            onChange={(e) => setQuizPrompt(e.target.value)}
            placeholder="New trivia prompt..."
            className="rounded-xl ch-elevated px-3 py-2 text-xs sm:col-span-2"
            required
          />
          <div className="flex gap-2">
            <input
              type="text"
              value={quizAnswer}
              onChange={(e) => setQuizAnswer(e.target.value)}
              placeholder="Correct answer"
              className="rounded-xl ch-elevated px-3 py-2 text-xs flex-1"
              required
            />
            <button type="submit" className="px-3 py-2 rounded-xl bg-[var(--ch-gold)] text-black text-xs font-bold">
              Add Q
            </button>
          </div>
        </form>
        <p className="text-xs text-[var(--ch-text-muted)]">
          Active Daily Puzzles: {puzzles.slice(0, 5).map((p) => `Day ${p.dayIndex + 1} (${p.targetMovieId})`).join(', ')}...
        </p>
      </section>

      {/* Tanglish Lexicon Manager */}
      <section className="ch-card rounded-2xl p-5 space-y-3">
        <h2 className="text-sm font-bold flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-[var(--ch-gold)]" />
          Tanglish Lexicon & Live Tester
        </h2>
        <div className="ch-elevated rounded-xl p-3 text-xs space-y-1.5">
          <input
            type="text"
            value={testPhrase}
            onChange={(e) => setTestPhrase(e.target.value)}
            className="w-full rounded-lg bg-black/30 border border-[var(--ch-border)] px-3 py-2 text-xs"
          />
          <p className="text-[var(--ch-text-muted)]">
            Decision: <strong className="text-[var(--ch-gold)] uppercase">{liveTestDecision.action}</strong> — {liveTestDecision.reason}
          </p>
        </div>
        <form onSubmit={handleAddLexicon} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
          <input
            type="text"
            value={newTerm}
            onChange={(e) => setNewTerm(e.target.value)}
            placeholder="Term"
            className="rounded-xl ch-elevated px-3 py-2 text-xs"
            required
          />
          <select value={newCategory} onChange={(e) => setNewCategory(e.target.value as LexiconEntry['category'])} className="rounded-xl ch-elevated px-3 py-2 text-xs">
            <option value="hype">hype</option>
            <option value="banter">banter</option>
            <option value="abuse">abuse</option>
            <option value="slur">slur</option>
            <option value="threat">threat</option>
            <option value="piracy">piracy</option>
          </select>
          <select value={newSeverity} onChange={(e) => setNewSeverity(e.target.value as LexiconEntry['severity'])} className="rounded-xl ch-elevated px-3 py-2 text-xs">
            <option value="allow">allow</option>
            <option value="soften">soften</option>
            <option value="hide">hide</option>
            <option value="block">block</option>
          </select>
          <button type="submit" className="rounded-xl bg-[var(--ch-gold)] text-black text-xs font-bold py-2 inline-flex items-center justify-center gap-1">
            <Plus className="h-3.5 w-3.5" /> Add Term
          </button>
        </form>
        <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
          {lexicon.map((entry) => (
            <div key={entry.id} className="ch-elevated rounded-lg px-2.5 py-1 text-xs flex items-center gap-2">
              <span className="font-semibold">{entry.term}</span>
              <span className="text-[10px] text-[var(--ch-text-muted)]">{entry.severity}</span>
              <button type="button" onClick={() => void repo.removeLexiconEntry(entry.id).then(load)} className="text-red-400">
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
