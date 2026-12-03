import type { LivePost, SpoilerCheckResult, SpoilerTag } from './types';

interface SpoilerPattern {
  label: string;
  regex: RegExp;
  weight: number;
}

const SPOILER_PATTERNS: SpoilerPattern[] = [
  {
    label: 'explicit_spoiler_warning',
    regex: /\b(spoiler alert|spoilers ahead|story twist|plot twist)\b/i,
    weight: 0.75,
  },
  {
    label: 'character_death',
    regex:
      /\b(dies in the|dies at the|gets killed|was killed|hero dies|villain dies|father dies|mother dies|sethuru|sethuruvan|sethuduvaan|seththu poitan|kolai aagiduvar|saaguraru)\b/i,
    weight: 0.9,
  },
  {
    label: 'identity_twist',
    regex:
      /\b(is actually the|turns out to be|real villain is|villain is actually|double role|twin brother|undercover cop|mole is|traitor is|betrays him|betrays her|avaru thaan villain|avan dhaan villain|appaa thaan villain)\b/i,
    weight: 0.85,
  },
  {
    label: 'cameo_reveal',
    regex:
      /\b(secret cameo|surprise cameo|post[- ]credit scene|post[- ]credits|end credit|cameo by|guest appearance by|climax cameo|last 5 mins cameo)\b/i,
    weight: 0.8,
  },
  {
    label: 'ending_detail',
    regex:
      /\b(in the climax he|in the climax she|ending-la|climax twist enna|twist enna na|padam climax-la|last scene-la|interval twist enna|interval-la avan|flashback-la avaru)\b/i,
    weight: 0.85,
  },
  {
    label: 'tamil_spoiler_terms',
    regex: /(கிளைமாக்ஸ் ட்விஸ்ட்|இறந்துவிடுகிறார்|உண்மையான வில்லன்|கடைசி காட்சியில்)/,
    weight: 0.9,
  },
];

export function detectSpoiler(text: string): SpoilerCheckResult {
  const cleaned = text.trim();
  if (!cleaned) {
    return { hasSpoilerSignal: false, confidence: 0, matchedSignals: [] };
  }

  let totalWeight = 0;
  const matchedSignals: string[] = [];

  for (const pattern of SPOILER_PATTERNS) {
    if (pattern.regex.test(cleaned)) {
      matchedSignals.push(pattern.label);
      totalWeight = Math.max(totalWeight, pattern.weight) + (matchedSignals.length > 1 ? 0.1 : 0);
    }
  }

  const confidence = Math.min(0.99, Number(totalWeight.toFixed(2)));
  const hasSpoilerSignal = confidence >= 0.7;

  return {
    hasSpoilerSignal,
    confidence,
    matchedSignals,
    reason: hasSpoilerSignal
      ? `Detected likely plot reveal (${matchedSignals.join(', ')}). Auto-tagged to protect unwatched fans.`
      : undefined,
  };
}

export function resolvePostSpoilerTag(
  authorTag: SpoilerTag,
  text: string
): {
  effectiveTag: SpoilerTag;
  autoRetagged: boolean;
  spoilerReason?: string;
} {
  if (authorTag === 'contains_spoilers') {
    return { effectiveTag: 'contains_spoilers', autoRetagged: false };
  }

  const check = detectSpoiler(text);
  if (check.hasSpoilerSignal) {
    return {
      effectiveTag: 'contains_spoilers',
      autoRetagged: true,
      spoilerReason: check.reason,
    };
  }

  return { effectiveTag: 'spoiler_free', autoRetagged: false };
}

export function canRevealSpoilerContent(
  containsSpoilers: boolean,
  authorUserId: string,
  hasWatchedMovie: boolean,
  viewerUserId?: string | null
): boolean {
  if (!containsSpoilers) return true;
  if (hasWatchedMovie) return true;
  if (viewerUserId && authorUserId === viewerUserId) return true;
  return false;
}

export function canRevealLivePost(
  post: Pick<LivePost, 'effectiveSpoilerTag' | 'userId'>,
  hasWatchedMovie: boolean,
  viewerUserId?: string | null
): boolean {
  return canRevealSpoilerContent(
    post.effectiveSpoilerTag === 'contains_spoilers',
    post.userId,
    hasWatchedMovie,
    viewerUserId
  );
}
