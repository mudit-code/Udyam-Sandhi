import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  clientVersion?: string;
};

// Incrementing this version forces the running dev server to discard any stale in-memory PrismaClient
const PRISMA_CLIENT_VERSION = "2026-10-11-v4-reload";

const dbUrl =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_PRISMA_URL ||
  process.env.POSTGRES_URL ||
  process.env.STORAGE_URL;

function createPrismaClient(): PrismaClient {
  try {
    // In long-running development environments, clear require.cache so new client generated on disk is loaded
    if (typeof require !== 'undefined' && require.cache) {
      for (const key of Object.keys(require.cache)) {
        if (key.includes('.prisma') || key.includes('@prisma')) {
          delete require.cache[key];
        }
      }
      const FreshClient = require('@prisma/client').PrismaClient;
      return new FreshClient({
        datasourceUrl: dbUrl,
        log: ['query'],
      });
    }
  } catch (_) {}

  return new PrismaClient({
    datasourceUrl: dbUrl,
    log: ['query'],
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
