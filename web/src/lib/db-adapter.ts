import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaPg } from "@prisma/adapter-pg";
import { databaseUrl, isPostgres } from "./db-url";

/**
 * Driver adapter for DATABASE_URL: SQLite file locally, Postgres in production.
 * Neon (production) goes through Neon's serverless driver, which talks WebSocket on port 443:
 * recommended for serverless functions, and it also works on networks that block port 5432
 * (the hackathon Wi-Fi does, so `npm run db:seed:prod` needs it). Any other Postgres uses `pg`.
 */
export function createAdapter() {
  const url = databaseUrl();
  if (!isPostgres(url)) return new PrismaBetterSqlite3({ url });
  if (new URL(url).hostname.endsWith(".neon.tech")) return new PrismaNeon({ connectionString: url });
  return new PrismaPg({ connectionString: url });
}
