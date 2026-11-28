// Derives prisma/schema.postgres.prisma from prisma/schema.prisma (the single source of truth).
// Local development uses SQLite; production (Vercel + Neon) uses Postgres. Prisma cannot read the
// provider from an env var, so we generate a copy that differs only in the provider line.
// prisma.config.ts picks one of the two schemas from DATABASE_URL. Runs on every npm install.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const dir = fileURLToPath(new URL("../prisma/", import.meta.url));
const source = readFileSync(dir + "schema.prisma", "utf8");
const pattern = /(datasource db \{\s*provider\s*=\s*)"sqlite"/;

if (!pattern.test(source)) {
  console.error('postgres-schema: expected `provider = "sqlite"` in the datasource block of prisma/schema.prisma');
  process.exit(1);
}

const header = "// GENERATED from schema.prisma by scripts/postgres-schema.mjs. Do not edit; edit schema.prisma.\n\n";
writeFileSync(dir + "schema.postgres.prisma", header + source.replace(pattern, '$1"postgresql"'));
