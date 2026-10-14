import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  clientVersion?: string;
};

// Incrementing this version forces the running dev server to discard any stale in-memory PrismaClient
const PRISMA_CLIENT_VERSION = "2026-10-11-v4-reload";

const rawDbUrl =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_PRISMA_URL ||
  process.env.POSTGRES_URL ||
  process.env.STORAGE_URL;

function formatDatabaseUrl(raw?: string): string | undefined {
  if (!raw) return undefined;
  // On Windows, 'localhost' resolves to IPv6 [::1] first. If PostgreSQL only listens on IPv4,
  // the connection hangs for 5 seconds before falling back to 127.0.0.1.
  let url = raw.replace('@localhost:', '@127.0.0.1:');
  if (!url.includes('connect_timeout=')) {
    url += (url.includes('?') ? '&' : '?') + 'connect_timeout=3';
  }
  return url;
}

const dbUrl = formatDatabaseUrl(rawDbUrl);

function createPrismaClient(): PrismaClient {
  const logLevels: ('query' | 'info' | 'warn' | 'error')[] = process.env.DEBUG_PRISMA === 'true' 
    ? ['query', 'error', 'warn'] 
    : ['error', 'warn'];

  return new PrismaClient({
    datasourceUrl: dbUrl,
    log: logLevels,
  });
}

if (globalForPrisma.clientVersion !== PRISMA_CLIENT_VERSION) {
  if (globalForPrisma.prisma) {
    try {
      globalForPrisma.prisma.$disconnect();
    } catch (_) {}
  }
  globalForPrisma.prisma = undefined;
  globalForPrisma.clientVersion = PRISMA_CLIENT_VERSION;
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
  globalForPrisma.clientVersion = PRISMA_CLIENT_VERSION;
}
