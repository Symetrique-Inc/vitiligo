import { PrismaClient } from '@prisma/client';

// Build DATABASE_URL from the individual DB_* variables when it isn't set directly.
// Credentials come only from the environment: there are no built-in defaults, so a missing
// setting makes database calls fail clearly instead of silently using a known password.
if (!process.env.DATABASE_URL && process.env.DB_USER && process.env.DB_PASSWORD && process.env.DB_NAME) {
  const host = process.env.DB_HOST || '127.0.0.1';
  const port = process.env.DB_PORT || '3306';
  const user = encodeURIComponent(process.env.DB_USER);
  const pass = encodeURIComponent(process.env.DB_PASSWORD);
  process.env.DATABASE_URL = `mysql://${user}:${pass}@${host}:${port}/${process.env.DB_NAME}`;
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

