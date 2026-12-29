import { ASK_SUGGESTIONS } from '@/lib/assistantSuggestions';
import { translateStatic } from '@/lib/i18nServer';
import { prisma } from '@/lib/prisma';

/**
 * Assistant chats. Visitors agree to this before they start. No name, account, IP address or device is
 * stored, only a random visitor number (lib/assistantSession.ts), and email addresses and phone
 * numbers are removed first. Never log chat text.
 */

const keepMonths = () => Math.max(1, Number(process.env.ASSISTANT_KEEP_MONTHS) || 24);

/** Ids are random and made in the visitor's browser; knowing one is what allows rating or deleting it. */
export const isChatId = (value: unknown): value is string => typeof value === 'string' && /^[\w-]{16,64}$/.test(value);

/** The text of a question button on the chat page, not something the visitor wrote. */
export const isSuggestedQuestion = (text: string) =>
  ASK_SUGGESTIONS.some(({ question }) => [question, translateStatic(question, 'hi')].includes(text));

const EMAIL = /[^\s@<>"'(),;:]+@[^\s@<>"'(),;:]+\.[^\s@<>"'(),;:]{2,}/gu;
// 10 to 15 digits in any script, with the usual separators: +91 98765-43210, ९८७६५४३२१०
const PHONE = /\+?\p{Nd}(?:[\s().-]{0,2}\p{Nd}){9,14}/gu;

/** Takes out email addresses and phone numbers that a visitor typed by mistake. */
export function removeContactDetails(text: string): string {
  return text.replace(EMAIL, '[email removed]').replace(PHONE, '[number removed]');
}

let tablesReady: Promise<void> | null = null;

/** Creates the tables on first use (the live database has no migration step). */
export function ensureChatTables(): Promise<void> {
  tablesReady ??= (async () => {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS \`AssistantConversation\` (
        \`id\` VARCHAR(191) NOT NULL PRIMARY KEY,
        \`visitorId\` VARCHAR(191) NULL,
        \`language\` VARCHAR(191) NOT NULL DEFAULT 'en',
        \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        \`updatedAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
        INDEX \`AssistantConversation_updatedAt_idx\` (\`updatedAt\`),
        INDEX \`AssistantConversation_visitorId_idx\` (\`visitorId\`)
      ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
    `);
    // Tables made before the visitor number existed.
    const [{ n }] = await prisma.$queryRawUnsafe<{ n: bigint }[]>(`
      SELECT COUNT(*) AS n FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'AssistantConversation' AND COLUMN_NAME = 'visitorId'
    `);
    if (Number(n) === 0) {
      await prisma.$executeRawUnsafe(`
        ALTER TABLE \`AssistantConversation\` ADD COLUMN \`visitorId\` VARCHAR(191) NULL,
          ADD INDEX \`AssistantConversation_visitorId_idx\` (\`visitorId\`)
      `);
    }
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS \`AssistantMessage\` (
        \`id\` VARCHAR(191) NOT NULL PRIMARY KEY,
        \`conversationId\` VARCHAR(191) NOT NULL,
        \`role\` VARCHAR(191) NOT NULL,
        \`content\` TEXT NOT NULL,
        \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        INDEX \`AssistantMessage_conversationId_createdAt_idx\` (\`conversationId\`, \`createdAt\`),
        CONSTRAINT \`AssistantMessage_conversationId_fkey\` FOREIGN KEY (\`conversationId\`)
          REFERENCES \`AssistantConversation\` (\`id\`) ON DELETE CASCADE ON UPDATE CASCADE
      ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
    `);
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS \`AssistantFeedback\` (
        \`messageId\` VARCHAR(191) NOT NULL PRIMARY KEY,
        \`rating\` VARCHAR(191) NOT NULL,
        \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        CONSTRAINT \`AssistantFeedback_messageId_fkey\` FOREIGN KEY (\`messageId\`)
          REFERENCES \`AssistantMessage\` (\`id\`) ON DELETE CASCADE ON UPDATE CASCADE
      ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
    `);
  })().catch((error) => {
    tablesReady = null; // try again on the next request
    throw error;
  });
  return tablesReady;
}

export interface Exchange {
  conversationId: string;
  visitorId: string;
  language: string;
  question: { id: string; content: string; at: Date };
  answer: { id: string; content: string };
}

let lastCleanup = 0;

/** Saves one question with its answer and, once a day, deletes chats older than the keeping period. */
export async function saveExchange({ conversationId, visitorId, language, question, answer }: Exchange): Promise<void> {
  await ensureChatTables();
  // Answers of one chat can finish at the same moment. So: no upsert() (both would create the chat, and
  // one would fail), and inside the transaction the chat comes first (else they block each other).
  await prisma.assistantConversation.createMany({ data: [{ id: conversationId, visitorId, language }], skipDuplicates: true });
  await prisma.$transaction([
    prisma.assistantConversation.update({ where: { id: conversationId }, data: { language, updatedAt: new Date() } }),
    prisma.assistantMessage.createMany({
      data: [
        { id: question.id, conversationId, role: 'USER', content: question.content, createdAt: question.at },
        { id: answer.id, conversationId, role: 'ASSISTANT', content: answer.content },
      ],
    }),
  ]);

  if (Date.now() - lastCleanup > 24 * 60 * 60 * 1000) {
    lastCleanup = Date.now();
    const cutoff = new Date();
    cutoff.setMonth(cutoff.getMonth() - keepMonths());
    await prisma.assistantConversation.deleteMany({ where: { updatedAt: { lt: cutoff } } });
  }
}

/** Stores, changes or removes a rating. False when that answer was not saved. */
export async function rateAnswer(conversationId: string, messageId: string, rating: 'UP' | 'DOWN' | null): Promise<boolean> {
  await ensureChatTables();
  const message = await prisma.assistantMessage.findFirst({
    where: { id: messageId, conversationId, role: 'ASSISTANT' },
    select: { id: true },
  });
  if (!message) return false;
  if (rating === null) await prisma.assistantFeedback.deleteMany({ where: { messageId } });
  else await prisma.assistantFeedback.upsert({ where: { messageId }, create: { messageId, rating }, update: { rating } });
  return true;
}

/** Deletes whole conversations, with their messages and ratings. */
export async function deleteChats(ids: string[]): Promise<void> {
  await ensureChatTables();
  await prisma.assistantConversation.deleteMany({ where: { id: { in: ids } } });
}
