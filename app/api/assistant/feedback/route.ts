import { NextRequest, NextResponse } from 'next/server';
import { isChatId, rateAnswer } from '@/lib/assistantChats';
import { readAskSession } from '@/lib/assistantSession';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';

/** Thumbs up or down on a saved answer; `rating: null` takes it back. */
export async function POST(request: NextRequest) {
  if (!readAskSession(request)) return NextResponse.json({ error: 'not_verified' }, { status: 403 });
  if (!checkRateLimit(`ask-feedback:${getClientIp(request)}`, 60, 10 * 60 * 1000).allowed) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
  }
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const rating = body?.rating;
  if (!isChatId(body?.conversationId) || !isChatId(body?.messageId) || (rating !== 'UP' && rating !== 'DOWN' && rating !== null)) {
    return NextResponse.json({ error: 'invalid' }, { status: 400 });
  }
  try {
    const found = await rateAnswer(body.conversationId, body.messageId, rating);
    return NextResponse.json(found ? { ok: true } : { error: 'not_found' }, { status: found ? 200 : 404 });
  } catch (error) {
    console.error('Feedback could not be saved:', error instanceof Error ? error.name : 'unknown error');
    return NextResponse.json({ error: 'unavailable' }, { status: 503 });
  }
}
