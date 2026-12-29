import type { Prisma } from '@prisma/client';
import { ensureChatTables, isSuggestedQuestion } from '@/lib/assistantChats';
import { prisma } from '@/lib/prisma';

/** Reading saved assistant chats in the admin area: lists, one conversation, and CSV export. */

/** Time filters, by last activity: a chat continued today counts as today. */
const RANGE_DAYS = { '24h': 1, '7d': 7, '30d': 30, '90d': 90, all: null } as const;
export type ChatRange = keyof typeof RANGE_DAYS;
export const isChatRange = (value: unknown): value is ChatRange => typeof value === 'string' && value in RANGE_DAYS;

const PAGE_SIZE = 25;
const EXPORT_BATCH = 100;
/** How many questions of a chat the list shows; opening the chat shows all. */
const LIST_QUESTIONS = 5;

export interface ChatFilter {
  range: ChatRange;
  /** Only chats from this browser. */
  visitor?: string;
}

function whereOf({ range, visitor }: ChatFilter): Prisma.AssistantConversationWhereInput {
  const days = RANGE_DAYS[range];
  return {
    ...(days && { updatedAt: { gte: new Date(Date.now() - days * 24 * 60 * 60 * 1000) } }),
    ...(visitor && { visitorId: visitor }),
  };
}

export async function listChats(filter: ChatFilter, page: number) {
  await ensureChatTables();
  const where = whereOf(filter);
  const [rows, total, questions, visitors] = await Promise.all([
    prisma.assistantConversation.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { messages: { where: { role: 'USER' }, orderBy: { createdAt: 'asc' }, take: LIST_QUESTIONS, select: { content: true } } },
    }),
    prisma.assistantConversation.count({ where }),
    prisma.assistantMessage.count({ where: { role: 'USER', conversation: where } }),
    prisma.assistantConversation.findMany({ where, distinct: ['visitorId'], select: { visitorId: true } }),
  ]);

  const ids = rows.map((r) => r.id);
  const visitorIds = [...new Set(rows.flatMap((r) => r.visitorId ?? []))];
  const [counts, ratings, visitorChats] = await Promise.all([
    prisma.assistantMessage.groupBy({ by: ['conversationId'], where: { conversationId: { in: ids }, role: 'USER' }, _count: { id: true } }),
    prisma.assistantFeedback.findMany({
      where: { message: { conversationId: { in: ids } } },
      select: { rating: true, message: { select: { conversationId: true } } },
    }),
    // All chats of the visitor, not only those inside the filter.
    prisma.assistantConversation.groupBy({ by: ['visitorId'], where: { visitorId: { in: visitorIds } }, _count: { id: true } }),
  ]);
  const questionsOf = new Map(counts.map((c) => [c.conversationId, c._count.id]));
  const chatsOf = new Map(visitorChats.map((v) => [v.visitorId, v._count.id]));
  const rated = (id: string, rating: string) => ratings.filter((r) => r.message.conversationId === id && r.rating === rating).length;

  return {
    items: rows.map((r) => ({
      id: r.id,
      visitorId: r.visitorId,
      visitorChats: r.visitorId ? (chatsOf.get(r.visitorId) ?? 1) : 1,
      language: r.language,
      /** The visitor's exact words, oldest first. */
      asked: r.messages.map((m) => ({ text: m.content, suggested: isSuggestedQuestion(m.content) })),
      questions: questionsOf.get(r.id) ?? 0,
      up: rated(r.id, 'UP'),
      down: rated(r.id, 'DOWN'),
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    })),
    total,
    questions,
    visitors: visitors.length,
    page,
    pages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  };
}

const WITH_MESSAGES = {
  messages: { orderBy: { createdAt: 'asc' }, include: { feedback: { select: { rating: true } } } },
} satisfies Prisma.AssistantConversationInclude;

export async function readChat(id: string) {
  await ensureChatTables();
  const chat = await prisma.assistantConversation.findUnique({ where: { id }, include: WITH_MESSAGES });
  if (!chat) return null;
  return {
    id: chat.id,
    messages: chat.messages.map((m) => ({ id: m.id, role: m.role, content: m.content, createdAt: m.createdAt, rating: m.feedback?.rating ?? null })),
  };
}

/** Short name for a visitor's random number; also used on the admin page. */
export const visitorName = (visitorId: string | null) => (visitorId ? `Visitor ${visitorId.slice(0, 6).toUpperCase()}` : 'Unknown visitor');

const day = new Intl.DateTimeFormat('en-CA', { dateStyle: 'short', timeZone: 'Asia/Kolkata' });
const time = new Intl.DateTimeFormat('en-GB', { timeStyle: 'medium', timeZone: 'Asia/Kolkata' });

/** One CSV value. A leading = + - @ would run as a formula in Excel, so it gets an apostrophe. */
function cell(value: string | number): string {
  const text = String(value);
  return `"${(/^[\s]*[=+\-@]/.test(text) ? `'${text}` : text).replace(/"/g, '""')}"`;
}
const line = (values: (string | number)[]) => `${values.map(cell).join(',')}\r\n`;

/** The chats as CSV for Excel, one row per message, read from the database in small parts. */
export function exportChats(target: { id: string } | ChatFilter): ReadableStream<Uint8Array> {
  const where = 'id' in target ? { id: target.id } : whereOf(target);
  const encoder = new TextEncoder();
  let after: string | undefined;
  let started = false;
  return new ReadableStream({
    async pull(controller) {
      try {
        if (!started) {
          started = true;
          // The first character tells Excel that this is Unicode (Hindi and other scripts).
          controller.enqueue(encoder.encode(`\uFEFF${line(['Visitor', 'Conversation', 'Language', 'Date (India)', 'Time (India)', 'From', 'Message', 'Rating'])}`));
        }
        const chats = await prisma.assistantConversation.findMany({
          where,
          orderBy: [{ updatedAt: 'desc' }, { id: 'asc' }],
          take: EXPORT_BATCH,
          ...(after && { cursor: { id: after }, skip: 1 }),
          include: WITH_MESSAGES,
        });
        const text = chats.flatMap((chat) =>
          chat.messages.map((m) =>
            line([
              visitorName(chat.visitorId),
              chat.id,
              chat.language,
              day.format(m.createdAt),
              time.format(m.createdAt),
              m.role === 'USER' ? 'Visitor' : 'AI assistant',
              m.content,
              m.feedback ? (m.feedback.rating === 'UP' ? 'Helpful' : 'Not helpful') : '',
            ]),
          ),
        );
        if (text.length) controller.enqueue(encoder.encode(text.join('')));
        after = chats.at(-1)?.id;
        if (chats.length < EXPORT_BATCH) controller.close();
      } catch (error) {
        console.error('Chat export failed:', error instanceof Error ? error.name : 'unknown error');
        controller.error(new Error('export failed'));
      }
    },
  });
}
