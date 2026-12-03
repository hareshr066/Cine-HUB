import React, { useEffect, useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import {
  buildCineDleShareCard,
  evaluateCineDleGuess,
  evaluateConnectionsPick,
  evaluateHigherOrLower,
  findCastConnectionPath,
  getDailyPuzzleForIstDate,
  getIstDateString,
  scorePlotIn3Lines,
  scoreQuizAnswer,
  scoreTimelineSort,
  type CineDleGuessResult,
  type ConnectionsGroup,
  type DailyPuzzle,
  type GameSlug,
  type Movie,
  type MovieCredit,
  type Person,
  type Prediction,
  type QuizQuestion,
  type VerdictLabel,
} from '@cine-hub/core';
import { SEED_CONNECTIONS_PUZZLES } from '@cine-hub/api';
import { PosterArt } from '@/components/PosterArt';
import { mobileRepo, triggerHaptic, useAppStore } from '@/store/useAppStore';
import { RADII, SPACING, TOUCH_TARGET_MIN } from '@cine-hub/ui';

export default function GamePlayScreen() {
  const { slug } = useLocalSearchParams<{ slug: GameSlug }>();
  const { tokens, refreshUserState, bumpRevision } = useAppStore();

  const [movies, setMovies] = useState<Movie[]>([]);
  const [people, setPeople] = useState<Person[]>([]);
  const [credits, setCredits] = useState<MovieCredit[]>([]);
  const [puzzles, setPuzzles] = useState<DailyPuzzle[]>([]);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [resultMsg, setResultMsg] = useState<string | null>(null);

  // Cine-dle state
  const [guesses, setGuesses] = useState<CineDleGuessResult[]>([]);
  const [wonCineDle, setWonCineDle] = useState(false);

  // Plot-3-Lines & Frame-by-Frame state
  const [revealedLines, setRevealedLines] = useState<1 | 2 | 3>(1);
  const [sharpnessStep, setSharpnessStep] = useState<1 | 2 | 3>(1);

  // Timeline Sort state
  const [timelineIds, setTimelineIds] = useState<string[]>([]);

  // Connections & Higher/Lower state
  const connPuzzle = SEED_CONNECTIONS_PUZZLES[0];
  const [connTiles] = useState<string[]>(() =>
    connPuzzle.groups
      .flatMap((g) => g.items)
      .sort((a, b) => (a.charCodeAt(0) * 7 + a.length * 13) % 29 - (b.charCodeAt(0) * 7 + b.length * 13) % 29)
  );
  const [connSelected, setConnSelected] = useState<string[]>([]);
  const [connSolved, setConnSolved] = useState<ConnectionsGroup[]>([]);
  const [hlIdx, setHlIdx] = useState(0);
  const [hlStreak, setHlStreak] = useState(0);

  // Duel / Quiz state
  const [duelIndex, setDuelIndex] = useState(0);
  const [duelScore, setDuelScore] = useState(0);
  const [questionStartMs, setQuestionStartMs] = useState(Date.now());

  // FDFS Bingo state
  const [bingoMarked, setBingoMarked] = useState<number[]>([]);

  // Prediction League state
  const [predVerdict, setPredVerdict] = useState<VerdictLabel>('Blockbuster');
  const [predBand, setPredBand] = useState<Prediction['collectionBand']>('150Cr+');

  useEffect(() => {
    let active = true;
    async function load() {
      const [m, p, c, pz, qs] = await Promise.all([
        mobileRepo.listMovies(),
        mobileRepo.listPeople(),
        mobileRepo.listCredits(),
        mobileRepo.listDailyPuzzles(),
        mobileRepo.listQuizQuestions(),
      ]);
      if (!active) return;
      setMovies(m);
      setPeople(p);
      setCredits(c);
      setPuzzles(pz);
      setQuestions(qs);
      setTimelineIds(m.slice(5, 9).map((x) => x.id));
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  const istToday = getIstDateString();
  const todayPuzzle = useMemo(
    () => (puzzles.length > 0 ? getDailyPuzzleForIstDate(puzzles, istToday) : null),
    [puzzles, istToday]
  );
  const targetMovie = useMemo(
    () => movies.find((m) => m.id === todayPuzzle?.targetMovieId) ?? movies[0],
    [movies, todayPuzzle]
  );

  const finishGame = async (
    game: GameSlug,
    won: boolean,
    score: number,
    xpEarned: number,
    attempts: number,
    shareSummary: string
  ) => {
    await triggerHaptic(won ? 'success' : 'light');
    await mobileRepo.recordGameResult({
      game,
      istDate: istToday,
      won,
      score,
      xpEarned,
      attempts,
      shareSummary,
    });
    await refreshUserState();
    bumpRevision();
    setResultMsg(`${won ? '🏆 Victory!' : 'Good try!'} +${xpEarned} XP\n${shareSummary}`);
  };

  const handleCineDleGuess = async (guessMovie: Movie) => {
    if (!targetMovie || wonCineDle || guesses.length >= 6) return;
    const res = evaluateCineDleGuess(guessMovie, targetMovie);
    const nextGuesses = [...guesses, res];
    setGuesses(nextGuesses);
    if (res.isCorrect || nextGuesses.length >= 6) {
      setWonCineDle(res.isCorrect);
      const share = buildCineDleShareCard(istToday, nextGuesses, res.isCorrect);
      await finishGame(
        'cine_dle',
        res.isCorrect,
        res.isCorrect ? (7 - nextGuesses.length) * 20 : 10,
        res.isCorrect ? 80 : 25,
        nextGuesses.length,
        share
      );
    } else {
      void triggerHaptic('light');
    }
  };

  const castPath = useMemo(() => {
    if (people.length < 2 || credits.length === 0) return null;
    return findCastConnectionPath('act-kamal', 'act-vjs', credits);
  }, [people, credits]);

  const movieById = useMemo(() => new Map(movies.map((m) => [m.id, m])), [movies]);

  return (
    <ScrollView style={{ backgroundColor: tokens.bg }} contentContainerStyle={styles.scroll}>
      <Text style={[styles.title, { color: tokens.gold }]}>
        {slug?.replace(/_/g, ' ').toUpperCase() ?? 'KOLLYWOOD ARCADE'}
      </Text>

      {resultMsg && (
        <View style={[styles.resultCard, { backgroundColor: 'rgba(16,185,129,0.16)', borderColor: tokens.emerald }]}>
          <Text style={{ color: tokens.emerald, fontWeight: '800', fontSize: 13 }}>{resultMsg}</Text>
        </View>
      )}

      {/* 1. DAILY CINE-DLE */}
      {slug === 'cine_dle' && targetMovie && (
        <View style={{ gap: 12 }}>
          <Text style={{ color: tokens.textMuted, fontSize: 12 }}>
            Daily Puzzle ({istToday}) · 🟩 Exact · 🟨 Close · ⬛ Miss · ↑/↓ Year & Runtime hints
          </Text>

          {guesses.map((g, idx) => (
            <View
              key={`${g.guessMovieId}-${idx}`}
              style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.border, gap: 6 }]}
            >
              <Text style={{ color: tokens.text, fontWeight: '800', fontSize: 14 }}>
                {idx + 1}. {g.guessTitle} {g.isCorrect ? '✅' : ''}
              </Text>
              <View style={styles.clueGrid}>
                {[
                  { label: 'Year', val: `${g.year.value} ${g.year.direction === 'up' ? '↑' : g.year.direction === 'down' ? '↓' : '✓'}`, st: g.year.status },
                  { label: 'Genre', val: g.genre.value, st: g.genre.status },
                  { label: 'Hero', val: g.hero.value.split(' ')[0], st: g.hero.status },
                  { label: 'Dir', val: g.director.value.split(' ')[0], st: g.director.status },
                  { label: 'Music', val: g.music.value.split(' ')[0], st: g.music.status },
                  { label: 'Mins', val: `${g.runtime.value}m ${g.runtime.direction === 'up' ? '↑' : g.runtime.direction === 'down' ? '↓' : '✓'}`, st: g.runtime.status },
                ].map((c) => (
                  <View
                    key={c.label}
                    style={[
                      styles.clueBox,
                      {
                        backgroundColor:
                          c.st === 'exact'
                            ? 'rgba(16,185,129,0.28)'
                            : c.st === 'close'
                              ? 'rgba(245,185,66,0.28)'
                              : tokens.surfaceElevated,
                      },
                    ]}
                  >
                    <Text style={{ color: tokens.textMuted, fontSize: 9 }}>{c.label}</Text>
                    <Text style={{ color: tokens.text, fontSize: 11, fontWeight: '700' }} numberOfLines={1}>
                      {c.val}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ))}

          {!wonCineDle && guesses.length < 6 && (
            <View style={{ gap: 8 }}>
              <Text style={{ color: tokens.text, fontWeight: '700', fontSize: 13 }}>
                Tap a Tamil movie to guess ({6 - guesses.length} left):
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {movies.slice(0, 12).map((m) => (
                  <TouchableOpacity
                    key={m.id}
                    onPress={() => void handleCineDleGuess(m)}
                    style={[styles.optionChip, { backgroundColor: tokens.surfaceElevated }]}
                  >
                    <Text style={{ color: tokens.text, fontSize: 12, fontWeight: '700' }}>
                      {m.title} ({m.year})
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        </View>
      )}

      {/* 2. EMOJI DECODER */}
      {slug === 'emoji_decoder' && todayPuzzle && targetMovie && (
        <View style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.border, gap: 10 }]}>
          <Text style={{ fontSize: 36, textAlign: 'center' }}>{todayPuzzle.emojiClue}</Text>
          <Text style={{ color: tokens.gold, fontSize: 13, textAlign: 'center', fontWeight: '700' }}>
            Tanglish Hint: {todayPuzzle.tanglishHint}
          </Text>
          <Text style={{ color: tokens.textMuted, fontSize: 12, textAlign: 'center' }}>
            தமிழ் குறிப்பு: {todayPuzzle.tamilHint}
          </Text>
          {todayPuzzle.dialogueOptions.map((opt) => (
            <TouchableOpacity
              key={opt}
              onPress={() =>
                void finishGame(
                  'emoji_decoder',
                  opt === targetMovie.title,
                  opt === targetMovie.title ? 100 : 10,
                  opt === targetMovie.title ? 55 : 15,
                  1,
                  `Cine Hub Emoji Decoder: ${opt === targetMovie.title ? 'Solved!' : 'Missed'}`
                )
              }
              style={[styles.choiceBtn, { backgroundColor: tokens.surfaceElevated }]}
            >
              <Text style={{ color: tokens.text, fontWeight: '700' }}>{opt}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* 3. PLOT IN 3 LINES */}
      {slug === 'plot_3_lines' && todayPuzzle && targetMovie && (
        <View style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.border, gap: 10 }]}>
          <Text style={{ color: tokens.textMuted, fontSize: 12 }}>
            Fewer clues revealed = more XP! (1 line: 90 XP · 2 lines: 65 XP · 3 lines: 45 XP)
          </Text>
          {todayPuzzle.plotLines.slice(0, revealedLines).map((line, i) => (
            <View key={i} style={[styles.clueLine, { backgroundColor: tokens.surfaceElevated }]}>
              <Text style={{ color: tokens.gold, fontSize: 11, fontWeight: '800' }}>Clue {i + 1}</Text>
              <Text style={{ color: tokens.text, fontSize: 13 }}>{line}</Text>
            </View>
          ))}
          {revealedLines < 3 && (
            <TouchableOpacity
              onPress={() => setRevealedLines((r) => (r === 1 ? 2 : 3))}
              style={[styles.choiceBtn, { backgroundColor: tokens.goldSoft }]}
            >
              <Text style={{ color: tokens.gold, fontWeight: '800' }}>Reveal Next Clue</Text>
            </TouchableOpacity>
          )}
          {todayPuzzle.dialogueOptions.map((opt) => (
            <TouchableOpacity
              key={opt}
              onPress={() => {
                const won = opt === targetMovie.title;
                const sc = scorePlotIn3Lines(won, revealedLines);
                void finishGame(
                  'plot_3_lines',
                  won,
                  sc.score,
                  sc.xp,
                  revealedLines,
                  `Plot in ${revealedLines} line(s): ${won ? 'Solved!' : 'Missed'}`
                );
              }}
              style={[styles.choiceBtn, { backgroundColor: tokens.surfaceElevated }]}
            >
              <Text style={{ color: tokens.text, fontWeight: '700' }}>{opt}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* 4. CAST CONNECT (6 DEGREES) */}
      {slug === 'cast_connect' && castPath && (
        <View style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.border, gap: 10 }]}>
          <Text style={{ color: tokens.text, fontWeight: '800', fontSize: 15 }}>
            Connect Kamal Haasan → Vijay Sethupathi
          </Text>
          <Text style={{ color: tokens.textMuted, fontSize: 12 }}>
            Shortest Kollywood Degrees: {castPath.degrees} steps via{' '}
            {castPath.movieIds.map((mId) => movieById.get(mId)?.title ?? mId).join(' → ')}
          </Text>
          <TouchableOpacity
            onPress={() =>
              void finishGame('cast_connect', true, 100, 70, castPath.degrees, `Cast Connect solved in ${castPath.degrees} degrees!`)
            }
            style={[styles.choiceBtn, { backgroundColor: tokens.gold }]}
          >
            <Text style={{ color: '#000', fontWeight: '900' }}>Lock Connection & Claim +70 XP</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* 5. FRAME BY FRAME */}
      {slug === 'frame_by_frame' && targetMovie && (
        <View style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.border, gap: 10, alignItems: 'center' }]}>
          <View style={{ opacity: sharpnessStep === 1 ? 0.28 : sharpnessStep === 2 ? 0.62 : 1 }}>
            <PosterArt movie={targetMovie} width={160} height={224} compact={sharpnessStep < 3} />
          </View>
          {sharpnessStep < 3 && (
            <TouchableOpacity
              onPress={() => setSharpnessStep((s) => (s === 1 ? 2 : 3))}
              style={[styles.choiceBtn, { backgroundColor: tokens.goldSoft, width: '100%' }]}
            >
              <Text style={{ color: tokens.gold, fontWeight: '800' }}>Sharpen Frame ({sharpnessStep}/3)</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            onPress={() =>
              void finishGame('frame_by_frame', true, 100, 65, sharpnessStep, `Frame-by-Frame solved at step ${sharpnessStep}/3!`)
            }
            style={[styles.choiceBtn, { backgroundColor: tokens.gold, width: '100%' }]}
          >
            <Text style={{ color: '#000', fontWeight: '900' }}>Guess: {targetMovie.title}</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* 6. TIMELINE SORT */}
      {slug === 'timeline_sort' && (
        <View style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.border, gap: 10 }]}>
          <Text style={{ color: tokens.textMuted, fontSize: 12 }}>
            Tap up/down to order from oldest to newest release year:
          </Text>
          {timelineIds.map((mId, idx) => {
            const m = movieById.get(mId);
            return (
              <View key={mId} style={[styles.timelineRow, { backgroundColor: tokens.surfaceElevated }]}>
                <Text style={{ color: tokens.text, fontWeight: '700', flex: 1 }}>
                  {idx + 1}. {m?.title}
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    if (idx === 0) return;
                    const copy = [...timelineIds];
                    [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
                    setTimelineIds(copy);
                  }}
                  style={styles.moveBtn}
                >
                  <Text style={{ color: tokens.gold, fontWeight: '900' }}>↑</Text>
                </TouchableOpacity>
              </View>
            );
          })}
          <TouchableOpacity
            onPress={() => {
              const res = scoreTimelineSort(timelineIds, movieById);
              void finishGame(
                'timeline_sort',
                res.perfect,
                res.correctPositions * 25,
                res.xp,
                1,
                `Timeline Sort: ${res.correctPositions}/${res.total} exact!`
              );
            }}
            style={[styles.choiceBtn, { backgroundColor: tokens.gold }]}
          >
            <Text style={{ color: '#000', fontWeight: '900' }}>Submit Order</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* 7. DIALOGUE HINT & HEAD-TO-HEAD DUEL */}
      {(slug === 'duel' || slug === 'dialogue_hint') && questions.length > 0 && (
        <View style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.border, gap: 10 }]}>
          {(() => {
            const q = questions[duelIndex % questions.length];
            return (
              <>
                <Text style={{ color: tokens.gold, fontSize: 12, fontWeight: '800' }}>
                  Question {duelIndex + 1}/5 · {q.category.toUpperCase()} · Score: {duelScore}
                </Text>
                <Text style={{ color: tokens.text, fontSize: 15, fontWeight: '800' }}>{q.prompt}</Text>
                {q.tamilPrompt && (
                  <Text style={{ color: tokens.textMuted, fontSize: 12 }}>{q.tamilPrompt}</Text>
                )}
                {q.options.map((opt, idx) => (
                  <TouchableOpacity
                    key={opt}
                    onPress={() => {
                      const elapsed = Math.max(250, Date.now() - questionStartMs);
                      const check = scoreQuizAnswer({
                        selectedIndex: idx,
                        correctIndex: q.correctIndex,
                        elapsedMs: elapsed,
                      });
                      const nextScore = duelScore + check.points;
                      setDuelScore(nextScore);
                      if (duelIndex + 1 >= 5) {
                        void finishGame(
                          slug,
                          nextScore >= 200,
                          nextScore,
                          slug === 'duel' ? 120 : 50,
                          5,
                          `Kollywood Quiz Score: ${nextScore} pts`
                        );
                      } else {
                        setDuelIndex((i) => i + 1);
                        setQuestionStartMs(Date.now());
                      }
                    }}
                    style={[styles.choiceBtn, { backgroundColor: tokens.surfaceElevated }]}
                  >
                    <Text style={{ color: tokens.text, fontWeight: '700' }}>{opt}</Text>
                  </TouchableOpacity>
                ))}
              </>
            );
          })()}
        </View>
      )}

      {/* 8. PREDICTION LEAGUE */}
      {slug === 'prediction_league' && (
        <View style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.border, gap: 10 }]}>
          <Text style={{ color: tokens.text, fontWeight: '800', fontSize: 15 }}>
            Predict Kaalai Vaasal (Pongal 2027)
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {(['Blockbuster', 'Hit', 'Average', 'Flop'] as VerdictLabel[]).map((v) => (
              <TouchableOpacity
                key={v}
                onPress={() => setPredVerdict(v)}
                style={[styles.optionChip, { backgroundColor: predVerdict === v ? tokens.gold : tokens.surfaceElevated }]}
              >
                <Text style={{ color: predVerdict === v ? '#000' : tokens.text, fontWeight: '700' }}>{v}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {(['<25Cr', '25-75Cr', '75-150Cr', '150Cr+'] as const).map((b) => (
              <TouchableOpacity
                key={b}
                onPress={() => setPredBand(b)}
                style={[styles.optionChip, { backgroundColor: predBand === b ? tokens.teal : tokens.surfaceElevated }]}
              >
                <Text style={{ color: predBand === b ? '#000' : tokens.text, fontWeight: '700' }}>{b}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity
            onPress={async () => {
              await mobileRepo.submitPrediction('sardar-2', predVerdict, predBand);
              await finishGame('prediction_league', true, 100, 100, 1, `Predicted ${predVerdict} (${predBand})!`);
            }}
            style={[styles.choiceBtn, { backgroundColor: tokens.gold }]}
          >
            <Text style={{ color: '#000', fontWeight: '900' }}>Lock Prediction</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* 10. KOLLYWOOD CONNECTIONS */}
      {slug === 'connections' && (
        <View style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.border, gap: 10 }]}>
          <Text style={{ color: tokens.text, fontWeight: '800', fontSize: 15 }}>
            {connPuzzle.title} ({connSolved.length}/4 groups)
          </Text>
          {connSolved.map((g) => (
            <View key={g.id} style={{ padding: 10, borderRadius: 10, backgroundColor: 'rgba(0,224,84,0.16)' }}>
              <Text style={{ color: tokens.emerald, fontWeight: '800', fontSize: 12 }}>{g.title}</Text>
              <Text style={{ color: tokens.text, fontSize: 12 }}>{g.items.join(' · ')}</Text>
            </View>
          ))}
          <View style={styles.bingoGrid}>
            {connTiles
              .filter((t) => !connSolved.some((g) => g.items.includes(t)))
              .map((tile) => {
                const picked = connSelected.includes(tile);
                return (
                  <TouchableOpacity
                    key={tile}
                    onPress={() =>
                      setConnSelected((prev) =>
                        prev.includes(tile) ? prev.filter((x) => x !== tile) : prev.length < 4 ? [...prev, tile] : prev
                      )
                    }
                    style={[
                      styles.bingoCell,
                      {
                        backgroundColor: picked ? tokens.emerald : tokens.surfaceElevated,
                        borderColor: tokens.border,
                      },
                    ]}
                  >
                    <Text style={{ color: picked ? '#000' : tokens.text, fontSize: 11, fontWeight: '700', textAlign: 'center' }}>
                      {tile}
                    </Text>
                  </TouchableOpacity>
                );
              })}
          </View>
          <TouchableOpacity
            disabled={connSelected.length !== 4}
            onPress={async () => {
              const res = evaluateConnectionsPick(connPuzzle, connSelected);
              if (res.matchedGroup) {
                const next = [...connSolved, res.matchedGroup];
                setConnSolved(next);
                setConnSelected([]);
                if (next.length === 4) {
                  await finishGame('connections', true, 100, 90, 4, 'Solved Kollywood Connections!');
                }
              } else {
                void triggerHaptic('light');
                setConnSelected([]);
              }
            }}
            style={[styles.choiceBtn, { backgroundColor: tokens.emerald, opacity: connSelected.length === 4 ? 1 : 0.45 }]}
          >
            <Text style={{ color: '#000', fontWeight: '900' }}>Submit Group ({connSelected.length}/4)</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* 11. HIGHER OR LOWER */}
      {slug === 'higher_lower' && movies.length > 5 && (
        <View style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.border, gap: 10 }]}>
          <Text style={{ color: tokens.gold, fontWeight: '800' }}>Rating Streak: {hlStreak}</Text>
          <Text style={{ color: tokens.text, fontWeight: '800', fontSize: 15 }}>
            {movies[hlIdx % movies.length].title} ({movies[hlIdx % movies.length].avgRating.toFixed(1)} ★)
          </Text>
          <Text style={{ color: tokens.textMuted, fontSize: 12 }}>
            VS {movies[(hlIdx + 5) % movies.length].title} — Higher or Lower rating?
          </Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {(['higher', 'lower'] as const).map((g) => (
              <TouchableOpacity
                key={g}
                onPress={async () => {
                  const leftMovie = movies[hlIdx % movies.length];
                  const rightMovie = movies[(hlIdx + 5) % movies.length];
                  const res = evaluateHigherOrLower({ leftMovie, rightMovie, metric: 'rating', guess: g });
                  if (res.correct) {
                    setHlStreak((s) => s + 1);
                    setHlIdx((i) => (i + 3) % movies.length);
                  } else {
                    await finishGame('higher_lower', hlStreak >= 2, hlStreak * 20, Math.min(80, hlStreak * 15), hlStreak + 1, `Streak: ${hlStreak}`);
                    setHlStreak(0);
                    setHlIdx((i) => (i + 7) % movies.length);
                  }
                }}
                style={[styles.choiceBtn, { flex: 1, backgroundColor: g === 'higher' ? tokens.emerald : tokens.crimson }]}
              >
                <Text style={{ color: '#fff', fontWeight: '900' }}>{g.toUpperCase()}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* 9. FDFS BINGO */}
      {slug === 'fdfs_bingo' && (
        <View style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.border, gap: 10 }]}>
          <Text style={{ color: tokens.textMuted, fontSize: 12 }}>
            Tap FDFS theatre moments as they happen (spoiler-safe):
          </Text>
          <View style={styles.bingoGrid}>
            {[
              'Title Card Roar',
              'Intro Song Blast',
              'Parai BGM Drop',
              'Hero Punch Line',
              'Interval Twist',
              'Flashback Shift',
              'Mass Cameo Hint',
              'Climax Elevation',
              'End Standing Ovation',
            ].map((cell, idx) => {
              const marked = bingoMarked.includes(idx);
              return (
                <TouchableOpacity
                  key={cell}
                  onPress={() => {
                    const next = marked ? bingoMarked.filter((x) => x !== idx) : [...bingoMarked, idx];
                    setBingoMarked(next);
                    if (next.length >= 5) {
                      void finishGame('fdfs_bingo', true, 100, 60, next.length, 'FDFS Bingo 5+ moments marked!');
                    }
                  }}
                  style={[
                    styles.bingoCell,
                    {
                      backgroundColor: marked ? tokens.goldSoft : tokens.surfaceElevated,
                      borderColor: marked ? tokens.gold : tokens.border,
                    },
                  ]}
                >
                  <Text style={{ color: marked ? tokens.gold : tokens.text, fontSize: 11, fontWeight: '700', textAlign: 'center' }}>
                    {marked ? '✓ ' : ''}
                    {cell}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: SPACING.lg, gap: 14, paddingBottom: 40 },
  title: { fontSize: 20, fontWeight: '900' },
  card: { borderRadius: RADII.lg, borderWidth: 1, padding: 14 },
  resultCard: { borderRadius: RADII.md, borderWidth: 1, padding: 12 },
  clueGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  clueBox: { width: '31%', padding: 6, borderRadius: 8 },
  optionChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: RADII.full },
  choiceBtn: { minHeight: TOUCH_TARGET_MIN, borderRadius: RADII.md, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  clueLine: { padding: 10, borderRadius: RADII.md, gap: 4 },
  timelineRow: { flexDirection: 'row', alignItems: 'center', padding: 10, borderRadius: RADII.md },
  moveBtn: { paddingHorizontal: 12, paddingVertical: 6 },
  bingoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  bingoCell: { width: '31%', minHeight: 68, borderRadius: RADII.md, borderWidth: 1, padding: 6, alignItems: 'center', justifyContent: 'center' },
});
