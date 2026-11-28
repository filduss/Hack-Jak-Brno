import "dotenv/config";
import { defineConfig } from "prisma/config";
import { databaseUrl, isPostgres } from "./src/lib/db-url";

// SQLite locally (schema.prisma + migrations), Postgres in production (generated
// schema.postgres.prisma, synced with `prisma db push` on deploy). See web/README.md, "Databases".
const url = databaseUrl();
const postgres = isPostgres(url);

export default defineConfig({
  schema: postgres ? "prisma/schema.postgres.prisma" : "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // The CLI needs a direct (unpooled) connection; Neon on Vercel provides DATABASE_URL_UNPOOLED.
    url: postgres ? process.env.DATABASE_URL_UNPOOLED || url : url,
  },
});
