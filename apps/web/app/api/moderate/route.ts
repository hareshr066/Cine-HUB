import { NextResponse } from 'next/server';
import {
  DEFAULT_LEXICON,
  moderateTextWithHook,
  type LlmModerationHook,
} from '@cine-hub/core';

const optionalLlmHook: LlmModerationHook | undefined = process.env.LLM_MODERATION_API_KEY
  ? {
      async evaluateBorderline({ ruleDecision }) {
        return ruleDecision;
      },
    }
  : undefined;

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { text?: string; peaceMode?: boolean };
    const text = typeof body.text === 'string' ? body.text : '';
    const decision = await moderateTextWithHook(text, DEFAULT_LEXICON, {
      peaceMode: Boolean(body.peaceMode),
      llmHook: optionalLlmHook,
    });
    return NextResponse.json(decision);
  } catch {
    return NextResponse.json({ error: 'Invalid request payload' }, { status: 400 });
  }
}
