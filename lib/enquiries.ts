import { randomUUID } from 'crypto';
import type { NextRequest } from 'next/server';
import { getAdminUserFromRequest, type AdminSessionUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/** Messages from the public forms (Contact, Partner with Us, Ask the Expert). */

export const ENQUIRY_TYPES = ['CONTACT', 'PARTNER', 'EXPERT_QUESTION'] as const;
export const ENQUIRY_STATUSES = ['NEW', 'READ', 'REPLIED', 'ARCHIVED'] as const;
export type EnquiryType = (typeof ENQUIRY_TYPES)[number];
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

let tableReady: Promise<void> | null = null;

/** Creates the Enquiry table on first use (the live database has no migration step). */
export function ensureEnquiryTable(): Promise<void> {
  tableReady ??= prisma
    .$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS \`Enquiry\` (
        \`id\` VARCHAR(191) NOT NULL PRIMARY KEY,
        \`type\` VARCHAR(191) NOT NULL,
        \`status\` VARCHAR(191) NOT NULL DEFAULT 'NEW',
        \`name\` VARCHAR(191) NULL,
        \`email\` VARCHAR(191) NULL,
        \`organisation\` VARCHAR(191) NULL,
        \`subject\` VARCHAR(191) NULL,
        \`message\` TEXT NOT NULL,
        \`locale\` VARCHAR(191) NOT NULL DEFAULT 'en',
        \`handledBy\` VARCHAR(191) NULL,
        \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        \`updatedAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
        INDEX \`Enquiry_type_createdAt_idx\` (\`type\`, \`createdAt\`),
        INDEX \`Enquiry_status_createdAt_idx\` (\`status\`, \`createdAt\`)
      ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
    `)
    .then(() => undefined)
    .catch((error) => {
      tableReady = null; // try again on the next request
      throw error;
    });
  return tableReady;
}

export interface EnquiryInput {
  type: EnquiryType;
  name: string | null;
  email: string | null;
  organisation: string | null;
  subject: string | null;
  message: string;
  locale: string;
}

const EMAIL = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']{2,}$/;

/** Checks and trims a submitted form. Returns the clean values, or null when it is not valid. */
export function parseEnquiry(body: unknown): EnquiryInput | null {
  if (!body || typeof body !== 'object') return null;
  const b = body as Record<string, unknown>;
  const text = (key: string, max: number): string | null => {
    const value = typeof b[key] === 'string' ? (b[key] as string).trim() : '';
    return value && value.length <= max ? value : null;
  };
  const type = ENQUIRY_TYPES.find((t) => t === b.type);
  const message = text('message', type === 'EXPERT_QUESTION' ? 500 : 5000);
  if (!type || !message) return null;
  const locale = /^[a-z]{2}$/.test(String(b.locale)) ? String(b.locale) : 'en';
  const subject = text('subject', 190);

  // Expert questions are anonymous: any name or email sent along is dropped, not stored.
  if (type === 'EXPERT_QUESTION') return { type, name: null, email: null, organisation: null, subject, message, locale };

  const name = text('name', 190);
  const email = text('email', 190);
  const organisation = text('organisation', 190);
  if (!name || !email || !EMAIL.test(email)) return null;
  if (type === 'CONTACT' && !subject) return null;
  if (type === 'PARTNER' && (!organisation || b.consent !== true)) return null;
  return { type, name, email, organisation, subject, message, locale };
}

const errorCode = (error: unknown) => (error as { code?: string } | null)?.code;

/**
 * Saves a message. After a database restart the first query can hit a dead connection (P1017), so
 * it is tried once more. The id is chosen here, so a second try can never store the message twice.
 */
export async function saveEnquiry(enquiry: EnquiryInput): Promise<void> {
  const data = { id: randomUUID(), ...enquiry };
  try {
    await ensureEnquiryTable();
    await prisma.enquiry.create({ data });
  } catch (error) {
    if (errorCode(error) !== 'P1017') throw error;
    await ensureEnquiryTable();
    await prisma.enquiry.create({ data }).catch((again) => {
      if (errorCode(again) !== 'P2002') throw again; // P2002: the first try did save it
    });
  }
}

/** The signed-in super admin, checked against the database so removed admins lose access at once. */
export async function requireSuperAdmin(request: NextRequest): Promise<AdminSessionUser | null> {
  const session = await getAdminUserFromRequest(request);
  if (!session) return null;
  const admin = await prisma.adminUser.findUnique({ where: { id: session.id } });
  return admin?.isActive && admin.role === 'SUPER_ADMIN' ? session : null;
}
