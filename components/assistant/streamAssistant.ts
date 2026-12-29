import type { ChatMessage } from './conversations';

/** The longest earlier message the server accepts. */
const MAX_HISTORY_CHARS = 4000;

/** How many earlier messages to send with a new question (the server also trims). */
const HISTORY_TO_SEND = 4;

type AssistantEvent =
  | { type: 'text'; text: string }
  | { type: 'error'; message: string; retry_after?: number; code?: string }
  | { type: 'done' };

/**
 * A visitor-friendly failure; `retryAfter` (seconds) is set when the server asks to wait, and
 * `code` is "verify" or "renew" when the visitor must accept the notice or pass the human check
 * again, and "later" when trying again only makes sense hours later.
 */
export class AssistantError extends Error {
  constructor(message: string, readonly retryAfter?: number, readonly code?: string) {
    super(message);
  }
}

/** Builds the history sent to the server: completed turns only, starting on a user message. */
export function buildRequestMessages(history: ChatMessage[], question: string) {
  const completed = history
    .filter((m) => !m.error && m.content.trim())
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_HISTORY_CHARS) }));
  let recent = completed.slice(-HISTORY_TO_SEND);
  while (recent.length && recent[0].role !== 'user') recent = recent.slice(1);
  // Two user messages in a row (after a failed reply) are fine for the API: it merges them.
  return [...recent, { role: 'user' as const, content: question }];
}

/**
 * Sends a question to /api/assistant and calls onText for each streamed piece of the answer.
 * Resolves when the answer is complete; throws AssistantError with a visitor-friendly message.
 */
export async function streamAssistant(options: {
  history: ChatMessage[];
  question: string;
  language: string;
  /** Random ids, under which the server keeps a copy. */
  ids: { conversationId: string; questionId: string; answerId: string };
  signal: AbortSignal;
  onText: (text: string) => void;
}): Promise<void> {
  const res = await fetch('/api/assistant', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages: buildRequestMessages(options.history, options.question),
      language: options.language,
      ...options.ids,
    }),
    signal: options.signal,
  });

  if (!res.ok || !res.body) {
    let message = 'The assistant is not available right now. Please try again after some time.';
    let code: string | undefined;
    let retryAfter = Number(res.headers.get('Retry-After')) || undefined;
    try {
      const data = await res.json();
      if (typeof data?.error === 'string') message = data.error;
      if (typeof data?.retryAfter === 'number') retryAfter = data.retryAfter;
      if (typeof data?.code === 'string') code = data.code;
    } catch {
      // keep the default message
    }
    throw new AssistantError(message, retryAfter, code);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    // Server-Sent Events are separated by a blank line.
    let boundary = buffer.indexOf('\n\n');
    while (boundary !== -1) {
      const chunk = buffer.slice(0, boundary);
      buffer = buffer.slice(boundary + 2);
      boundary = buffer.indexOf('\n\n');

      for (const line of chunk.split('\n')) {
        if (!line.startsWith('data:')) continue;
        let event: AssistantEvent;
        try {
          event = JSON.parse(line.slice(5).trim());
        } catch {
          continue;
        }
        if (event.type === 'text') options.onText(event.text);
        else if (event.type === 'error') throw new AssistantError(event.message, event.retry_after || undefined, event.code);
        else if (event.type === 'done') return;
      }
    }
  }
}
