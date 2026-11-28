import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@/generated/prisma/client";

// One client per server process; reuse it across hot reloads in dev.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createClient() {
  const adapter = new PrismaBetterSqlite3({
    url: process.env.DATABASE_URL ?? "file:./dev.db",
  });
  return new PrismaClient({ adapter });
}

// After `prisma generate` (e.g. a pulled migration), hot reload brings a new PrismaClient class,
// but the old instance survives on globalThis and lacks the new models. Replace it, don't reuse it.
const cached = globalForPrisma.prisma;
export const prisma = cached instanceof PrismaClient ? cached : createClient();
if (cached && cached !== prisma) void cached.$disconnect();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
