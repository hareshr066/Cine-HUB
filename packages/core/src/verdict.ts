import type {
  IntervalVote,
  LivePost,
  ShowPhase,
  VerdictForecast,
  VerdictLabel,
} from './types';

const PHASE_ORDER: ShowPhase[] = [
  'before_show',
  'intro',
  'interval',
  'post_interval',
  'climax',
  'after_show',
];

const PHASE_WEIGHT: Record<ShowPhase, number> = {
  before_show: 0.6,
  intro: 0.85,
  interval: 1.0,
  post_interval: 1.15,
  climax: 1.35,
  after_show: 1.45,
};

const POLL_SCORES = {
  mass: 95,
  good: 74,
  average: 46,
  boring: 18,
} as const;

export function computePostSentiment(post: LivePost): number {
  const pos =
    post.reactions.mass * 1.0 +
    post.reactions.goosebumps * 1.05 +
    post.reactions.emotional * 0.85;
  const neg = post.reactions.boring * 0.9 + post.reactions.mokkai * 1.1;

  const totalReactions = pos + neg;
  let reactionComponent = 58;
  if (totalReactions > 0) {
    const ratio = (pos - neg) / totalReactions;
    reactionComponent = 50 + ratio * 46;
  }

  if (typeof post.starRating === 'number') {
    const ratingScore = ((post.starRating - 0.5) / 4.5) * 100;
    return Math.round(reactionComponent * 0.55 + ratingScore * 0.45);
  }

  return Math.round(Math.max(4, Math.min(98, reactionComponent)));
}

export function mapScoreToVerdict(score: number): VerdictLabel {
  if (score >= 76) return 'Blockbuster';
  if (score >= 58) return 'Hit';
  if (score >= 40) return 'Average';
  return 'Flop';
}

export function computeVerdictForecast(input: {
  movieId: string;
  posts: LivePost[];
  intervalVotes: IntervalVote[];
  brigadeUserIds?: Set<string>;
}): VerdictForecast {
  const { movieId, posts, intervalVotes, brigadeUserIds } = input;

  const eligiblePosts = posts.filter(
    (p) => p.movieId === movieId && (p.moderation.action === 'allow' || p.moderation.action === 'soften')
  );
  const movieVotes = intervalVotes.filter((v) => v.movieId === movieId);

  let weightedReactionSum = 0;
  let reactionWeightTotal = 0;
  let weightedRatingSum = 0;
  let ratingWeightTotal = 0;
  let lowTrustCount = 0;

  const phaseBuckets = new Map<ShowPhase, { sum: number; weight: number; count: number }>();
  for (const phase of PHASE_ORDER) {
    phaseBuckets.set(phase, { sum: 0, weight: 0, count: 0 });
  }

  for (const post of eligiblePosts) {
    const baseTrust = Math.max(0.15, Math.min(1, post.authorTrustScore));
    const isBrigader = brigadeUserIds?.has(post.userId) ?? false;
    const effectiveTrust = isBrigader ? baseTrust * 0.25 : baseTrust;
    if (effectiveTrust < 0.5) lowTrustCount += 1;

    const phaseMult = PHASE_WEIGHT[post.phase];
    const postWeight = effectiveTrust * phaseMult;
    const sentiment = computePostSentiment(post);

    weightedReactionSum += sentiment * postWeight;
    reactionWeightTotal += postWeight;

    if (typeof post.starRating === 'number') {
      const starScore = ((post.starRating - 0.5) / 4.5) * 100;
      weightedRatingSum += starScore * effectiveTrust;
      ratingWeightTotal += effectiveTrust;
    }

    const bucket = phaseBuckets.get(post.phase)!;
    bucket.sum += sentiment * postWeight;
    bucket.weight += postWeight;
    bucket.count += 1;
  }

  const reactionScore =
    reactionWeightTotal > 0 ? Math.round(weightedReactionSum / reactionWeightTotal) : 55;
  const ratingScore =
    ratingWeightTotal > 0 ? Math.round(weightedRatingSum / ratingWeightTotal) : reactionScore;

  let pollSum = 0;
  for (const vote of movieVotes) pollSum += POLL_SCORES[vote.choice];
  const intervalPollScore =
    movieVotes.length > 0 ? Math.round(pollSum / movieVotes.length) : reactionScore;

  const phaseTrend = PHASE_ORDER.map((phase) => {
    const bucket = phaseBuckets.get(phase)!;
    return {
      phase,
      avgScore: bucket.weight > 0 ? Math.round(bucket.sum / bucket.weight) : 0,
      count: bucket.count,
    };
  });

  const early = phaseTrend.filter((p) => p.phase === 'before_show' || p.phase === 'intro' || p.phase === 'interval');
  const late = phaseTrend.filter((p) => p.phase === 'climax' || p.phase === 'after_show');
  const earlyTotal = early.reduce((acc, p) => acc + p.count, 0);
  const lateTotal = late.reduce((acc, p) => acc + p.count, 0);

  const earlyAvg =
    earlyTotal > 0
      ? early.reduce((acc, p) => acc + p.avgScore * p.count, 0) / earlyTotal
      : reactionScore;
  const lateAvg =
    lateTotal > 0
      ? late.reduce((acc, p) => acc + p.avgScore * p.count, 0) / lateTotal
      : reactionScore;

  const phaseMomentum = Math.round(lateAvg - earlyAvg);

  const combinedRaw =
    reactionScore * 0.45 +
    intervalPollScore * 0.25 +
    ratingScore * 0.2 +
    Math.max(0, Math.min(100, 50 + phaseMomentum * 1.5)) * 0.1;

  const finalScore = Math.round(Math.max(5, Math.min(98, combinedRaw)));
  const verdict = mapScoreToVerdict(finalScore);

  const sampleSize = eligiblePosts.length + movieVotes.length;
  const activePhases = phaseTrend.filter((p) => p.count > 0).length;
  const confidence = Math.round(
    Math.min(
      96,
      Math.max(
        18,
        Math.min(55, sampleSize * 1.3) +
          activePhases * 7 +
          (Math.abs(reactionScore - intervalPollScore) < 15 && sampleSize >= 8 ? 10 : 3)
      )
    )
  );

  const trustAdjustmentNote =
    lowTrustCount > 0
      ? `${lowTrustCount} low-trust or flagged-brigade posts were down-weighted.`
      : 'All contributing reactions came from normal-trust fan accounts.';

  const explanation: string[] = [
    `Weighted theatre reactions average ${reactionScore}/100 across ${eligiblePosts.length} eligible posts.`,
    movieVotes.length > 0
      ? `Interval Bang poll (${movieVotes.length} votes) sits at ${intervalPollScore}/100.`
      : 'Interval Bang poll is still warming up — forecast leans on reaction sentiment.',
    ratingWeightTotal > 0
      ? `Spoiler-free star ratings average ${((ratingScore / 100) * 4.5 + 0.5).toFixed(1)}★.`
      : 'Waiting for more spoiler-free star ratings.',
    phaseMomentum >= 4
      ? `Strong word-of-mouth lift: Climax & After-Show buzz rose +${phaseMomentum} pts.`
      : phaseMomentum <= -4
        ? `Word-of-mouth cooled by ${phaseMomentum} pts from early hype to After-Show.`
        : 'Sentiment stayed steady from Interval through After-Show.',
    trustAdjustmentNote,
  ];

  return {
    movieId,
    verdict,
    confidence,
    score: finalScore,
    sampleSize,
    disclaimer: 'Early fan forecast, not an official result',
    phaseTrend,
    breakdown: {
      reactionScore,
      intervalPollScore,
      ratingScore,
      phaseMomentum,
      trustAdjustmentNote,
    },
    explanation,
  };
}
