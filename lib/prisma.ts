import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

const connectionString = process.env.DATABASE_URL!;

// Di serverless (Vercel), tiap instance lambda butuh pool minimal —
// koneksi langsung tanpa pooling cepat membanjiri batas role Postgres.
// max > 1 tetap diperlukan: loader halaman menjalankan beberapa query
// paralel (Promise.all) — dengan max:1 query-query itu terserialisasi
// dan memperlambat render saat cache miss / cold start.
const poolMax = Number(process.env.DATABASE_POOL_MAX ?? 5);
const adapter =
  process.env.NODE_ENV === "production"
    ? new PrismaPg({ connectionString, max: poolMax, idleTimeoutMillis: 5000 })
    : new PrismaPg(connectionString);

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;