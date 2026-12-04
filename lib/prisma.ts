import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

const connectionString = process.env.DATABASE_URL!;

// Di serverless (Vercel), tiap instance lambda butuh pool minimal —
// koneksi langsung tanpa pooling cepat membanjiri batas role Postgres.
const adapter =
  process.env.NODE_ENV === "production"
    ? new PrismaPg({ connectionString, max: 1, idleTimeoutMillis: 5000 })
    : new PrismaPg(connectionString);

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;