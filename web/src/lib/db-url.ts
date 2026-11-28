// Which database we talk to is decided by DATABASE_URL alone:
// "file:…" = local SQLite (development), "postgres://…" / "postgresql://…" = Postgres (Vercel + Neon).
// Used by src/lib/prisma.ts, prisma/seed.ts and prisma.config.ts so the rule lives in one place.

export const DEFAULT_DATABASE_URL = "file:./dev.db";

export function databaseUrl(): string {
  return process.env.DATABASE_URL || DEFAULT_DATABASE_URL;
}

export function isPostgres(url: string): boolean {
  return /^postgres(ql)?:\/\//.test(url);
}
