import type { NextRequest } from 'next/server';
import { isChatId, removeContactDetails, saveExchange } from '@/lib/assistantChats';
import { humanCheck, readAskSession } from '@/lib/assistantSession';
import { ASK_SUGGESTIONS } from '@/lib/assistantSuggestions';
import { translateStatic } from '@/lib/i18nServer';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';

/**
 * Proxy between the browser and the Python assistant service (assistant/).
 *
 * The browser only ever talks to this same-origin route. The Python service URL and
 * the shared secret stay on the server. The reply is streamed back unchanged as
 * Server-Sent Events: `data: {"type":"text","text":"..."}`, then `data: {"type":"done"}`.
 *
 * A question needs a session (notice accepted, human check passed; see session/route.ts). Email
 * addresses and phone numbers are removed before it goes to the AI. Every finished answer is saved
 * with its question; visitors agree to that before they start.
 */

const LANGUAGES = new Set(['en', 'hi', 'mr', 'bn', 'ta', 'te', 'kn']);

// Minimum time between two questions from the same visitor, and one question at a time.
// Stops rapid resending or retry-clicking from reaching the model (and the bill).
const MIN_GAP_MS = Number(process.env.ASSISTANT_MIN_GAP_SECONDS ?? 5) * 1000;
const lastRequestAt = new Map<string, number>();
const inFlight = new Map<string, number>(); // visitor -> start time; stale after 2 minutes
const IN_FLIGHT_MAX_MS = 2 * 60 * 1000;

if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const cutoff = Date.now() - 10 * 60 * 1000;
    for (const [ip, at] of lastRequestAt) if (at < cutoff) lastRequestAt.delete(ip);
  }, 5 * 60 * 1000).unref?.();
}
const MAX_MESSAGES = 20;
const MAX_CHARS = 4000;
const MAX_QUESTION_CHARS = 1000;
const MAX_BODY_CHARS = 100_000;
// After this many questions the visitor passes the human check again.
const MAX_PER_SESSION = 40;
// Questions per day from one address. Many phones can share one address, so keep it generous.
const MAX_PER_VISITOR_DAY = Number(process.env.ASSISTANT_DAILY_PER_VISITOR) || 100;
const DAY_MS = 24 * 60 * 60 * 1000;

type ChatMessage = { role: 'user' | 'assistant'; content: string };

interface Parsed {
  messages: ChatMessage[];
  language: string;
  /** Random ids from the visitor's browser, under which the chat is saved. */
  ids: { conversation: string; question: string; answer: string };
}

function parseBody(body: unknown): Parsed | null {
  if (!body || typeof body !== 'object') return null;
  const { messages, language = 'en' } = body as { messages?: unknown; language?: unknown };
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAX_MESSAGES) return null;
  if (typeof language !== 'string' || !LANGUAGES.has(language)) return null;

  const clean: ChatMessage[] = [];
  for (const m of messages) {
    if (!m || typeof m !== 'object') return null;
    const { role, content } = m as { role?: unknown; content?: unknown };
    if (role !== 'user' && role !== 'assistant') return null;
    if (typeof content !== 'string' || !content.trim() || content.length > MAX_CHARS) return null;
    clean.push({ role, content: removeContactDetails(content) });
  }
  if (clean[0].role !== 'user' || clean[clean.length - 1].role !== 'user') return null;
  if (clean[clean.length - 1].content.length > MAX_QUESTION_CHARS) return null;

  const { conversationId, questionId, answerId } = body as Record<string, unknown>;
  if (!isChatId(conversationId) || !isChatId(questionId) || !isChatId(answerId)) return null;
  return { messages: clean, language, ids: { conversation: conversationId, question: questionId, answer: answerId } };
}

// Shown to visitors; the chat page translates them (data/en_translations.json). Say plainly what is
// wrong and when to try again. Code "later" means hours: the page then shows no "try again" button.
const UNAVAILABLE = 'The assistant is not available right now. Please try again after some time.';
const READ_FAQS = 'Meanwhile, you can read [our FAQs](/faqs).';

function jsonError(status: number, message: string, retryAfter?: number, code?: string) {
  return Response.json(
    { error: message, ...(retryAfter && { retryAfter }), ...(code && { code }) },
    { status, headers: retryAfter ? { 'Retry-After': String(retryAfter) } : undefined },
  );
}

/** One of the question buttons, not something the visitor wrote. */
const isReadyMade = (messages: ChatMessage[]) =>
  messages.length === 1 &&
  ASK_SUGGESTIONS.some(({ question }) => [question, translateStatic(question, 'hi')].includes(messages[0].content));

/** The full answer text from the streamed events, or '' if it failed or did not finish. */
function completeAnswer(stream: string): string {
  let text = '';
  let done = false;
  for (const line of stream.split('\n')) {
    if (!line.startsWith('data:')) continue;
    try {
      const event = JSON.parse(line.slice(5)) as { type?: string; text?: string };
      if (event.type === 'error') return '';
      if (event.type === 'text') text += event.text ?? '';
      if (event.type === 'done') done = true;
    } catch {
      return '';
    }
  }
  return done ? text.trim() : '';
}

/**
 * Passes the streamed answer on unchanged. Ends the visitor's in-flight slot when it finishes or is
 * cancelled, and hands the complete answer to `onAnswer`.
 */
function releaseWhenDone(
  body: ReadableStream<Uint8Array>,
  release: () => void,
  onAnswer: (answer: string) => void,
): ReadableStream<Uint8Array> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let received = '';
  return new ReadableStream({
    async pull(controller) {
      try {
        const { done, value } = await reader.read();
        if (done) {
          release();
          controller.close();
          const answer = completeAnswer(received);
          if (answer) onAnswer(answer);
        } else {
          received += decoder.decode(value, { stream: true });
          controller.enqueue(value);
        }
      } catch (error) {
        release();
        controller.error(error);
      }
    },
    cancel(reason) {
      release();
      return reader.cancel(reason);
    },
  });
}

export async function POST(request: NextRequest) {
  const assistantUrl = process.env.ASSISTANT_URL;
  const secret = process.env.ASSISTANT_SHARED_SECRET;
  if (!assistantUrl || !secret || humanCheck().mode === 'missing') {
    return jsonError(503, UNAVAILABLE, undefined, 'later');
  }

  const session = readAskSession(request);
  if (!session) {
    return jsonError(403, 'Please confirm that you are human to continue.', undefined, 'verify');
  }

  // Per visitor (in-memory, per server process): one question at a time, a short gap
  // between questions, and at most 20 questions every 10 minutes.
  const ip = getClientIp(request);
  if (Date.now() - (inFlight.get(ip) ?? 0) < IN_FLIGHT_MAX_MS) {
    return jsonError(429, 'Please wait for the current answer to finish.', 3);
  }
  const sinceLast = Date.now() - (lastRequestAt.get(ip) ?? 0);
  if (sinceLast < MIN_GAP_MS) {
    return jsonError(429, 'Please wait a few seconds before your next question.', Math.ceil((MIN_GAP_MS - sinceLast) / 1000));
  }
  const limit = checkRateLimit(`assistant:${ip}`, 20, 10 * 60 * 1000);
  if (!limit.allowed) {
    const retryAfter = Math.max(1, Math.ceil((limit.resetTime - Date.now()) / 1000));
    return jsonError(429, 'You have asked many questions in a short time. Please try again after a few minutes.', retryAfter);
  }
  if (!checkRateLimit(`assistant-day:${ip}`, MAX_PER_VISITOR_DAY, DAY_MS).allowed) {
    return jsonError(429, `You have reached today’s question limit. Please come back tomorrow. ${READ_FAQS}`, undefined, 'later');
  }
  if (!checkRateLimit(`assistant-session:${session.id}`, MAX_PER_SESSION, DAY_MS).allowed) {
    return jsonError(403, 'Please confirm that you are human to continue.', undefined, 'renew');
  }
  lastRequestAt.set(ip, Date.now());

  let parsed: ReturnType<typeof parseBody>;
  try {
    const raw = await request.text();
    parsed = raw.length > MAX_BODY_CHARS ? null : parseBody(JSON.parse(raw));
  } catch {
    parsed = null;
  }
  if (!parsed) {
    return jsonError(400, 'This message could not be sent. Please make it shorter and try again.');
  }

  const { messages, language, ids } = parsed;
  const askedAt = new Date();
  inFlight.set(ip, Date.now());
  const release = () => inFlight.delete(ip);

  let upstream: Response;
  try {
    upstream = await fetch(`${assistantUrl.replace(/\/$/, '')}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Assistant-Key': secret },
      body: JSON.stringify({ messages, language, remember: isReadyMade(messages) }),
      signal: request.signal, // stop the Python side if the visitor closes the chat
      cache: 'no-store',
    });
  } catch {
    release();
    return jsonError(502, UNAVAILABLE, 60);
  }

  if (!upstream.ok || !upstream.body) {
    release();
    return jsonError(502, UNAVAILABLE, 60);
  }

  const saveAnswer = (answer: string) => {
    saveExchange({
      conversationId: ids.conversation,
      visitorId: session.visitor,
      language,
      question: { id: ids.question, content: messages[messages.length - 1].content, at: askedAt },
      answer: { id: ids.answer, content: answer },
    }).catch((error) => {
      // Never log the chat itself.
      console.error('Chat could not be saved:', error instanceof Error ? error.name : 'unknown error');
    });
  };

  return new Response(releaseWhenDone(upstream.body, release, saveAnswer), {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'X-Accel-Buffering': 'no',
    },
  });
}
