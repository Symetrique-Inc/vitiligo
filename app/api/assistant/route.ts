import { checkRateLimit, getClientIp } from '@/lib/rateLimit';

/**
 * Proxy between the browser and the Python assistant service (assistant/).
 *
 * The browser only ever talks to this same-origin route. The Python service URL and
 * the shared secret stay on the server. The reply is streamed back unchanged as
 * Server-Sent Events: `data: {"type":"text","text":"..."}`, then `data: {"type":"done"}`.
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

type ChatMessage = { role: 'user' | 'assistant'; content: string };

function parseBody(body: unknown): { messages: ChatMessage[]; language: string } | null {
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
    clean.push({ role, content });
  }
  if (clean[0].role !== 'user' || clean[clean.length - 1].role !== 'user') return null;
  return { messages: clean, language };
}

function jsonError(status: number, message: string, retryAfter?: number) {
  return Response.json(
    retryAfter ? { error: message, retryAfter } : { error: message },
    { status, headers: retryAfter ? { 'Retry-After': String(retryAfter) } : undefined },
  );
}

/** Ends the visitor's in-flight slot when the streamed answer finishes or is cancelled. */
function releaseWhenDone(body: ReadableStream<Uint8Array>, release: () => void): ReadableStream<Uint8Array> {
  const reader = body.getReader();
  return new ReadableStream({
    async pull(controller) {
      try {
        const { done, value } = await reader.read();
        if (done) {
          release();
          controller.close();
        } else {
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

export async function POST(request: Request) {
  const assistantUrl = process.env.ASSISTANT_URL;
  const secret = process.env.ASSISTANT_SHARED_SECRET;
  if (!assistantUrl || !secret) {
    return jsonError(503, 'The assistant is not available right now.');
  }

  // Per visitor (in-memory, per server process): one question at a time, a short gap
  // between questions, and at most 20 questions every 10 minutes.
  const ip = getClientIp(request);
  if (Date.now() - (inFlight.get(ip) ?? 0) < IN_FLIGHT_MAX_MS) {
    return jsonError(429, 'Please wait for the current answer to finish.', 3);
  }
  const sinceLast = Date.now() - (lastRequestAt.get(ip) ?? 0);
  if (sinceLast < MIN_GAP_MS) {
    return jsonError(429, 'Please wait a moment before sending another message.', Math.ceil((MIN_GAP_MS - sinceLast) / 1000));
  }
  const limit = checkRateLimit(`assistant:${ip}`, 20, 10 * 60 * 1000);
  if (!limit.allowed) {
    const retryAfter = Math.max(1, Math.ceil((limit.resetTime - Date.now()) / 1000));
    return jsonError(429, 'Too many messages. Please wait a few minutes and try again.', retryAfter);
  }
  lastRequestAt.set(ip, Date.now());

  let parsed: ReturnType<typeof parseBody>;
  try {
    parsed = parseBody(await request.json());
  } catch {
    parsed = null;
  }
  if (!parsed) {
    return jsonError(400, 'Invalid message.');
  }

  inFlight.set(ip, Date.now());
  const release = () => inFlight.delete(ip);

  let upstream: Response;
  try {
    upstream = await fetch(`${assistantUrl.replace(/\/$/, '')}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Assistant-Key': secret },
      body: JSON.stringify(parsed),
      signal: request.signal, // stop the Python side if the visitor closes the chat
      cache: 'no-store',
    });
  } catch {
    release();
    return jsonError(502, 'The assistant is not available right now.', 15);
  }

  if (!upstream.ok || !upstream.body) {
    release();
    return jsonError(502, 'The assistant is not available right now.', 15);
  }

  return new Response(releaseWhenDone(upstream.body, release), {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'X-Accel-Buffering': 'no',
    },
  });
}
