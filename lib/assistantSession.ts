import { createHmac, randomUUID, timingSafeEqual } from 'crypto';
import type { NextRequest, NextResponse } from 'next/server';

/**
 * A visitor may use the AI assistant after agreeing that the chat is kept and passing Cloudflare
 * Turnstile (a check that they are human). A signed cookie remembers this for 12 hours. A second one
 * holds a random visitor number for a year, so chats from the same browser can be seen together.
 * Neither says who the visitor is; another device or a cleared browser gets a new number.
 */

const COOKIE = 'onevitiligo_ask_session';
const VISITOR_COOKIE = 'onevitiligo_ask_visitor';
const HOURS = 12;
const VISITOR_DAYS = 365;
/** Raise this when the text visitors agree to changes in meaning: everybody is then asked again. */
const NOTICE_VERSION = 2;

export interface AskSession {
  id: string;
  visitor: string;
  notice: number;
  exp: number;
}

const sign = (cookie: string, payload: string, secret: string) =>
  createHmac('sha256', secret).update(`${cookie}:${payload}`).digest('base64url');

/** The content of a signed cookie, or null when it is missing or was changed by somebody. */
function readSigned(request: NextRequest, cookie: string): string | null {
  const secret = process.env.ASSISTANT_SHARED_SECRET;
  const [payload, signature] = (request.cookies.get(cookie)?.value ?? '').split('.');
  if (!secret || !payload || !signature) return null;
  const expected = Buffer.from(sign(cookie, payload, secret));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  return Buffer.from(payload, 'base64url').toString();
}

function writeSigned(response: NextResponse, cookie: string, content: string, expires: number): void {
  const payload = Buffer.from(content).toString('base64url');
  response.cookies.set(cookie, `${payload}.${sign(cookie, payload, process.env.ASSISTANT_SHARED_SECRET ?? '')}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/api/assistant',
    expires: new Date(expires),
  });
}

export function readAskSession(request: NextRequest): AskSession | null {
  try {
    const session = JSON.parse(readSigned(request, COOKIE) ?? 'null') as AskSession | null;
    return session?.visitor && session.notice === NOTICE_VERSION && session.exp > Date.now() ? session : null;
  } catch {
    return null;
  }
}

/** Starts a session for somebody who agreed. A returning browser keeps its visitor number. */
export function startAskSession(request: NextRequest, response: NextResponse): void {
  const now = Date.now();
  const visitor = readSigned(request, VISITOR_COOKIE) ?? randomUUID();
  const session: AskSession = { id: randomUUID(), visitor, notice: NOTICE_VERSION, exp: now + HOURS * 60 * 60 * 1000 };
  writeSigned(response, COOKIE, JSON.stringify(session), session.exp);
  writeSigned(response, VISITOR_COOKIE, visitor, now + VISITOR_DAYS * 24 * 60 * 60 * 1000);
}

export type HumanCheck = { mode: 'on'; siteKey: string; secretKey: string } | { mode: 'off' } | { mode: 'missing' };

/** Without keys the assistant stays closed in production; `next dev` skips the check. */
export function humanCheck(): HumanCheck {
  const siteKey = process.env.TURNSTILE_SITE_KEY;
  const secretKey = process.env.TURNSTILE_SECRET_KEY;
  if (siteKey && secretKey) return { mode: 'on', siteKey, secretKey };
  return { mode: process.env.NODE_ENV === 'production' ? 'missing' : 'off' };
}

/** Asks Cloudflare whether the token is real. Each token works once. The visitor's address is not sent. */
export async function isHuman(token: unknown, secretKey: string): Promise<boolean> {
  if (typeof token !== 'string' || !token || token.length > 2048) return false;
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret: secretKey, response: token }),
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });
    const result = (await res.json()) as { success?: boolean; 'error-codes'?: string[] };
    if (!result.success) console.warn('Human check refused:', result['error-codes']?.join(', ') || res.status);
    return result.success === true;
  } catch {
    console.error('Human check could not reach Cloudflare');
    return false;
  }
}
