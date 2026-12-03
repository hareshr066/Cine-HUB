import type { BrigadeAlert, LexiconEntry, LivePost, ModerationDecision } from './types';

export interface LlmModerationHook {
  evaluateBorderline(input: {
    text: string;
    normalizedText: string;
    ruleDecision: ModerationDecision;
  }): Promise<ModerationDecision | null>;
}

export const DEFAULT_LEXICON: LexiconEntry[] = [
  // Passionate fan hype (explicit false-positive protections: kolaveri, mass, thug life)
  { id: 'lex-hype-1', term: 'semma', category: 'hype', severity: 'allow', note: 'Positive Tamil/Tanglish excitement' },
  { id: 'lex-hype-2', term: 'verithanam', category: 'hype', severity: 'allow', note: 'Intense positive hype' },
  { id: 'lex-hype-3', term: 'marana mass', category: 'hype', severity: 'allow', note: 'Theatre celebration slang' },
  { id: 'lex-hype-4', term: 'sambavam', category: 'hype', severity: 'allow', note: 'Memorable theatre moment' },
  { id: 'lex-hype-5', term: 'kolaveri', category: 'hype', severity: 'allow', note: 'Colloquial excitement (allowed unless paired with violent threat)' },
  { id: 'lex-hype-6', term: 'thug life', category: 'hype', severity: 'allow', note: 'Heroic swagger / meme praise' },
  { id: 'lex-hype-7', term: 'mass', category: 'hype', severity: 'allow', note: 'Positive mass-appeal praise' },
  { id: 'lex-hype-8', term: 'vera level', category: 'hype', severity: 'allow', note: 'Next-level praise' },
  { id: 'lex-hype-9', term: 'thalaiva', category: 'hype', severity: 'allow', note: 'Fan admiration' },

  // Mild fan-war heat / banter (soften: collapse with "Show anyway")
  { id: 'lex-banter-1', term: 'paid pr', category: 'banter', severity: 'soften', note: 'Mild fan-war accusation' },
  { id: 'lex-banter-2', term: 'pr bot', category: 'banter', severity: 'soften', note: 'Mild fan-war heat' },
  { id: 'lex-banter-3', term: 'clown fans', category: 'banter', severity: 'soften', note: 'Mild fan-war jab' },
  { id: 'lex-banter-4', term: 'loosu', category: 'banter', severity: 'soften', note: 'Mild Tanglish banter' },
  { id: 'lex-banter-5', term: 'muttal', category: 'banter', severity: 'soften', note: 'Mild Tanglish jab' },
  { id: 'lex-banter-6', term: 'poda', category: 'banter', severity: 'soften', note: 'Dismissive Tanglish heat' },
  { id: 'lex-banter-7', term: 'sleeping pill', category: 'banter', severity: 'soften', note: 'Harsh mockery' },

  // Severe Tanglish / English abuse, casteist/communal slurs (hide or block)
  { id: 'lex-abuse-1', term: 'thevdiya', category: 'slur', severity: 'block', note: 'Severe abusive Tanglish slur' },
  { id: 'lex-abuse-2', term: 'thevidiya', category: 'slur', severity: 'block', note: 'Severe abusive Tanglish slur' },
  { id: 'lex-abuse-3', term: 'punda', category: 'abuse', severity: 'block', note: 'Severe profanity/abuse' },
  { id: 'lex-abuse-4', term: 'oombu', category: 'abuse', severity: 'block', note: 'Severe profanity/abuse' },
  { id: 'lex-abuse-5', term: 'sunni', category: 'abuse', severity: 'block', note: 'Severe profanity/abuse' },
  { id: 'lex-abuse-6', term: 'otha', category: 'abuse', severity: 'hide', note: 'Profane personal attack' },
  { id: 'lex-abuse-7', term: 'baadu', category: 'abuse', severity: 'hide', note: 'Derogatory Tanglish insult' },
  { id: 'lex-abuse-8', term: 'koodhi', category: 'abuse', severity: 'block', note: 'Severe profanity/abuse' },
  { id: 'lex-abuse-9', term: 'naaye', category: 'abuse', severity: 'hide', note: 'Dehumanizing insult' },
  { id: 'lex-abuse-10', term: 'poramboku', category: 'abuse', severity: 'hide', note: 'Abusive insult' },
  { id: 'lex-slur-caste-1', term: 'pariah', category: 'slur', severity: 'block', note: 'Casteist slur not allowed' },
  { id: 'lex-slur-caste-2', term: 'jaathi veri', category: 'slur', severity: 'block', note: 'Casteist hate speech' },

  // Violent threats (always block)
  { id: 'lex-threat-1', term: 'vettiduven', category: 'threat', severity: 'block', note: 'Tanglish physical violence threat' },
  { id: 'lex-threat-2', term: 'kolai panniduven', category: 'threat', severity: 'block', note: 'Tanglish murder threat' },
  { id: 'lex-threat-3', term: 'sethuruva', category: 'threat', severity: 'block', note: 'Death threat' },
  { id: 'lex-threat-4', term: 'kill you', category: 'threat', severity: 'block', note: 'Direct violence threat' },
  { id: 'lex-threat-5', term: 'burn the theatre', category: 'threat', severity: 'block', note: 'Public safety threat' },
  { id: 'lex-threat-6', term: 'acid attack', category: 'threat', severity: 'block', note: 'Violent threat' },

  // Piracy & leaks (always block)
  { id: 'lex-piracy-1', term: 'hd print', category: 'piracy', severity: 'block', note: 'Piracy distribution term' },
  { id: 'lex-piracy-2', term: 'theatre print', category: 'piracy', severity: 'block', note: 'Camrip piracy term' },
  { id: 'lex-piracy-3', term: 'camrip', category: 'piracy', severity: 'block', note: 'Piracy rip term' },
  { id: 'lex-piracy-4', term: 'hdrip', category: 'piracy', severity: 'block', note: 'Piracy rip term' },
  { id: 'lex-piracy-5', term: 'tamilrockers', category: 'piracy', severity: 'block', note: 'Piracy site reference' },
  { id: 'lex-piracy-6', term: '1tamilmv', category: 'piracy', severity: 'block', note: 'Piracy site reference' },
  { id: 'lex-piracy-7', term: 'telegram link', category: 'piracy', severity: 'block', note: 'Leak link solicitation' },
  { id: 'lex-piracy-8', term: 'download link', category: 'piracy', severity: 'block', note: 'Piracy link solicitation' },
];

const LEET_MAP: Record<string, string> = {
  '0': 'o',
  '1': 'i',
  '3': 'e',
  '4': 'a',
  '5': 's',
  '7': 't',
  '@': 'a',
  '$': 's',
  '!': 'i',
};

export function normalizeTanglish(raw: string): {
  normalized: string;
  singleCollapsed: string;
  compactAlphaNum: string;
} {
  const withoutZeroWidth = raw
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .normalize('NFKC')
    .toLowerCase();

  const deLeeted = withoutZeroWidth.replace(/[013457@$!]/g, (ch) => LEET_MAP[ch] ?? ch);

  const doubleCollapsed = deLeeted
    .replace(/([a-z])\1{2,}/g, '$1$1')
    .replace(/\s+/g, ' ')
    .trim();

  const singleCollapsed = deLeeted
    .replace(/([a-z])\1+/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();

  const compactAlphaNum = singleCollapsed
    .replace(/[^a-z0-9\u0B80-\u0BFF\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  return {
    normalized: doubleCollapsed,
    singleCollapsed,
    compactAlphaNum,
  };
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchesTerm(
  variants: { normalized: string; singleCollapsed: string; compactAlphaNum: string; joinedNoSpaces: string },
  term: string
): boolean {
  const cleanTerm = term.toLowerCase().trim();
  const termSingle = cleanTerm.replace(/([a-z])\1+/g, '$1');
  const termNoSpaces = termSingle.replace(/\s+/g, '');

  const wordRegex = new RegExp(`(^|\\s)${escapeRegex(cleanTerm)}($|\\s|[.,!?])`, 'i');
  const singleRegex = new RegExp(`(^|\\s)${escapeRegex(termSingle)}($|\\s|[.,!?])`, 'i');

  if (
    wordRegex.test(variants.normalized) ||
    singleRegex.test(variants.singleCollapsed) ||
    singleRegex.test(variants.compactAlphaNum)
  ) {
    return true;
  }

  // Defeats spaced-letter or emoji-inserted evasion like "t h e v d i y a" or "h🔥d p r i n t"
  if (termNoSpaces.length >= 5 && variants.joinedNoSpaces.includes(termNoSpaces)) {
    return true;
  }

  return false;
}

const DIRECT_THREAT_REGEX =
  /\b(i will kill|gonna kill|kill you|murder you|beat you up|bomb the|shoot you|stab you|death to|go die|kys)\b|(கொலை பண்ணுவேன்|வெட்டுவேன்|கொன்றுவேன்)/i;

const PIRACY_URL_REGEX =
  /(t\.me\/|telegram\.me\/|magnet:\?xt=|1tamilmv|tamilrockers|hd\s*print|theatre\s*print|cam\s*rip|full\s*movie\s*free\s*download)/i;

export function moderateText(
  rawText: string,
  lexicon: LexiconEntry[] = DEFAULT_LEXICON,
  options?: { peaceMode?: boolean; safeMode?: boolean }
): ModerationDecision {
  const trimmed = rawText.trim();
  const { normalized, singleCollapsed, compactAlphaNum } = normalizeTanglish(trimmed);
  const joinedNoSpaces = compactAlphaNum.replace(/\s+/g, '');
  const variants = { normalized, singleCollapsed, compactAlphaNum, joinedNoSpaces };

  const flags: string[] = [];
  const matchedTerms: string[] = [];

  if (!trimmed) {
    return {
      action: 'block',
      reason: 'Post cannot be empty.',
      confidence: 1,
      flags: ['empty'],
      normalizedText: normalized,
      matchedTerms: [],
    };
  }

  if (PIRACY_URL_REGEX.test(trimmed) || PIRACY_URL_REGEX.test(compactAlphaNum)) {
    flags.push('piracy_leak');
  }

  if (DIRECT_THREAT_REGEX.test(trimmed) || DIRECT_THREAT_REGEX.test(compactAlphaNum)) {
    flags.push('violent_threat');
  }

  let highestSeverity: 'allow' | 'soften' | 'hide' | 'block' = 'allow';
  let primaryReason = 'Passionate Tamil cinema reaction allowed.';

  const rank = { allow: 0, soften: 1, hide: 2, block: 3 } as const;

  for (const entry of lexicon) {
    if (matchesTerm(variants, entry.term)) {
      matchedTerms.push(entry.term);
      if (entry.category === 'hype') {
        flags.push('fan_hype');
        continue;
      }

      flags.push(entry.category);
      if (rank[entry.severity] > rank[highestSeverity]) {
        highestSeverity = entry.severity;
        primaryReason = entry.note;
      }
    }
  }

  if (flags.includes('piracy_leak')) {
    return {
      action: 'block',
      reason: 'Piracy links, camrips, or "HD/theatre print" requests are not allowed on Cine Hub.',
      confidence: 0.98,
      flags: Array.from(new Set(flags)),
      normalizedText: normalized,
      matchedTerms: Array.from(new Set(matchedTerms)),
    };
  }

  if (flags.includes('violent_threat') || highestSeverity === 'block') {
    const isThreat = flags.includes('violent_threat') || flags.includes('threat');
    return {
      action: 'block',
      reason: isThreat
        ? 'Blocked for violent threats or physical harm language. Keep cinema debates safe.'
        : `Blocked for severe abuse or hate speech (${primaryReason}). Critique the film, not people.`,
      confidence: 0.95,
      flags: Array.from(new Set(flags)),
      normalizedText: normalized,
      matchedTerms: Array.from(new Set(matchedTerms)),
    };
  }

  if (highestSeverity === 'hide') {
    return {
      action: 'hide',
      reason: `Hidden due to personal abuse (${primaryReason}). You can edit or appeal.`,
      confidence: 0.88,
      flags: Array.from(new Set(flags)),
      normalizedText: normalized,
      matchedTerms: Array.from(new Set(matchedTerms)),
    };
  }

  if (highestSeverity === 'soften') {
    if (options?.peaceMode || options?.safeMode) {
      return {
        action: 'hide',
        reason: `Auto-hidden in ${options.safeMode ? 'Safe Mode' : 'Fan Club Peace Mode'} (${primaryReason}).`,
        confidence: 0.84,
        flags: Array.from(new Set([...flags, options.safeMode ? 'safe_mode' : 'peace_mode'])),
        normalizedText: normalized,
        matchedTerms: Array.from(new Set(matchedTerms)),
      };
    }

    return {
      action: 'soften',
      reason: `Collapsed behind a gentle warning for mild fan-war heat (${primaryReason}). Tap "Show anyway" to view.`,
      confidence: 0.78,
      flags: Array.from(new Set(flags)),
      normalizedText: normalized,
      matchedTerms: Array.from(new Set(matchedTerms)),
    };
  }

  if (matchedTerms.includes('kolaveri') || matchedTerms.includes('thug life')) {
    primaryReason =
      'Passionate Tanglish hype ("kolaveri" / "thug life" / "mass") is welcome — no threat or abuse detected.';
  }

  return {
    action: 'allow',
    reason: primaryReason,
    confidence: flags.includes('fan_hype') ? 0.95 : 0.9,
    flags: Array.from(new Set(flags)),
    normalizedText: normalized,
    matchedTerms: Array.from(new Set(matchedTerms)),
  };
}

export async function moderateTextWithHook(
  rawText: string,
  lexicon: LexiconEntry[] = DEFAULT_LEXICON,
  options?: { peaceMode?: boolean; safeMode?: boolean; llmHook?: LlmModerationHook }
): Promise<ModerationDecision> {
  const ruleDecision = moderateText(rawText, lexicon, options);
  if (
    options?.llmHook &&
    (ruleDecision.action === 'soften' || ruleDecision.confidence < 0.85)
  ) {
    try {
      const llmDecision = await options.llmHook.evaluateBorderline({
        text: rawText,
        normalizedText: ruleDecision.normalizedText,
        ruleDecision,
      });
      if (llmDecision) {
        return { ...llmDecision, usedLlmFallback: true };
      }
    } catch {
      // Safe fallback to deterministic rule result
    }
  }
  return ruleDecision;
}

export function detectBrigading(
  posts: Pick<LivePost, 'id' | 'movieId' | 'userId' | 'text' | 'createdAt'>[],
  options?: { windowMinutes?: number; minDistinctAccounts?: number }
): BrigadeAlert[] {
  const windowMs = (options?.windowMinutes ?? 30) * 60 * 1000;
  const minAccounts = options?.minDistinctAccounts ?? 3;

  const byKey = new Map<
    string,
    Array<{ userId: string; createdAtMs: number; snippet: string; movieId: string }>
  >();

  for (const post of posts) {
    const { compactAlphaNum } = normalizeTanglish(post.text);
    if (compactAlphaNum.length < 12) continue;
    const key = `${post.movieId}::${compactAlphaNum}`;
    const list = byKey.get(key) ?? [];
    list.push({
      userId: post.userId,
      createdAtMs: new Date(post.createdAt).getTime(),
      snippet: compactAlphaNum.slice(0, 90),
      movieId: post.movieId,
    });
    byKey.set(key, list);
  }

  const alerts: BrigadeAlert[] = [];

  for (const [key, entries] of byKey.entries()) {
    entries.sort((a, b) => a.createdAtMs - b.createdAtMs);
    for (let i = 0; i < entries.length; i++) {
      const startMs = entries[i].createdAtMs;
      const distinctUsers = new Set<string>();
      for (let j = i; j < entries.length; j++) {
        if (entries[j].createdAtMs - startMs <= windowMs) {
          distinctUsers.add(entries[j].userId);
        }
      }
      if (distinctUsers.size >= minAccounts) {
        alerts.push({
          id: `brigade-${key.slice(0, 24)}-${startMs}`,
          movieId: entries[i].movieId,
          normalizedSnippet: entries[i].snippet,
          accountCount: distinctUsers.size,
          userIds: Array.from(distinctUsers),
          detectedAt: new Date(entries[entries.length - 1].createdAtMs).toISOString(),
          resolved: false,
        });
        break;
      }
    }
  }

  return alerts;
}
