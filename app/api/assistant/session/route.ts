import { NextRequest, NextResponse } from 'next/server';
import { humanCheck, isHuman, readAskSession, startAskSession } from '@/lib/assistantSession';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';

const NO_STORE = { 'Cache-Control': 'no-store' };
const isAvailable = () =>
  Boolean(process.env.ASSISTANT_URL && process.env.ASSISTANT_SHARED_SECRET) && humanCheck().mode !== 'missing';

/** What the chat page needs before the first question. */
export async function GET(request: NextRequest) {
  const check = humanCheck();
  return NextResponse.json(
    {
      available: isAvailable(),
      ready: Boolean(readAskSession(request)),
      siteKey: check.mode === 'on' ? check.siteKey : null,
    },
    { headers: NO_STORE },
  );
}

/** The visitor agreed that the chat is kept. A new session also needs the human check. */
export async function POST(request: NextRequest) {
  if (!isAvailable()) return NextResponse.json({ error: 'unavailable' }, { status: 503, headers: NO_STORE });
  if (!checkRateLimit(`ask-session:${getClientIp(request)}`, 15, 10 * 60 * 1000).allowed) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429, headers: NO_STORE });
  }

  const body = (await request.json().catch(() => null)) as {
    token?: unknown;
    consent?: unknown;
    renew?: unknown;
  } | null;
  if (body?.consent !== true) return NextResponse.json({ error: 'invalid' }, { status: 400, headers: NO_STORE });

  // "renew": this session used up its questions, so start a new one with a new human check.
  if (body.renew !== true && readAskSession(request)) return NextResponse.json({ ready: true }, { headers: NO_STORE });
  const check = humanCheck();
  if (check.mode === 'on' && !(await isHuman(body.token, check.secretKey))) {
    return NextResponse.json({ error: 'not_verified' }, { status: 403, headers: NO_STORE });
  }

  const response = NextResponse.json({ ready: true }, { headers: NO_STORE });
  startAskSession(request, response);
  return response;
}
