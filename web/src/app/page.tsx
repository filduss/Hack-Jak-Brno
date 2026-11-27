import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";

// Placeholder landing page: proves React -> server component -> Prisma -> SQLite works.
// Replace with the real app.

async function DbStatus() {
  // better-sqlite3 is synchronous; without connection() the query would run at build time.
  await connection();
  const departments = await prisma.department.count();
  return (
    <p className="text-sm text-zinc-600 dark:text-zinc-400">
      Databáze OK: {departments} pracovišť (ukázková data).
    </p>
  );
}

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-6 px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Digital Ready</h1>
      <p className="text-lg text-zinc-700 dark:text-zinc-300">
        Krátké interaktivní posouzení připravenosti na nový nemocniční informační systém.
      </p>
      <Suspense fallback={<p className="text-sm text-zinc-500">Načítám databázi…</p>}>
        <DbStatus />
      </Suspense>
    </main>
  );
}
