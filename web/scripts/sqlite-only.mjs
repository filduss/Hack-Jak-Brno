// Guard for setup / db:migrate / db:reset: they use the SQLite migrations and may wipe data,
// so they refuse to run when DATABASE_URL points at Postgres (e.g. the live Neon demo DB).
// Production schema changes go through `prisma db push` in the Vercel build instead.
import "dotenv/config";

const url = process.env.DATABASE_URL || "file:./dev.db";
if (/^postgres(ql)?:\/\//.test(url)) {
  console.error(
    "This command is for the local SQLite database only, but DATABASE_URL points at Postgres.\n" +
      "Remove DATABASE_URL from web/.env (or set it to file:./dev.db), run `npx prisma generate`, and try again.\n" +
      "Production is updated by deploying (see web/README.md, Deploy).",
  );
  process.exit(1);
}
