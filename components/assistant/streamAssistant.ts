import type { ChatMessage } from './conversations';

/** How many earlier messages to send with a new question (the server also trims). */
const HISTORY_TO_SEND = 4;

type AssistantEvent =
  | { type: 'text'; text: string }
  | { type: 'error'; message: string; retry_after?: number }
  | { type: 'done' };

/** A visitor-friendly failure; `retryAfter` (seconds) is set when the server asks to wait. */
export class AssistantError extends Error {
  constructor(message: string, readonly retryAfter?: number) {
    super(message);
  }
}

/** Builds the history sent to the server: completed turns only, starting on a user message. */
export function buildRequestMessages(history: ChatMessage[], question: string) {
  const completed = history
    .filter((m) => !m.error && m.content.trim())
    .map((m) => ({ role: m.role, content: m.content }));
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
  signal: AbortSignal;
  onText: (text: string) => void;
}): Promise<void> {
  const res = await fetch('/api/assistant', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages: buildRequestMessages(options.history, options.question),
      language: options.language,
    }),
    signal: options.signal,
  });

  if (!res.ok || !res.body) {
    let message = 'The assistant is not available right now. Please try again later.';
    let retryAfter = Number(res.headers.get('Retry-After')) || undefined;
    try {
      const data = await res.json();
      if (typeof data?.error === 'string') message = data.error;
      if (typeof data?.retryAfter === 'number') retryAfter = data.retryAfter;
    } catch {
      // keep the default message
    }
    throw new AssistantError(message, retryAfter);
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
        else if (event.type === 'error') throw new AssistantError(event.message, event.retry_after || undefined);
        else if (event.type === 'done') return;
      }
    }
  }
}
