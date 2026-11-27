// Seed script (synthetic data only). Run with: npm run db:seed
import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaBetterSqlite3({ url: process.env.DATABASE_URL ?? "file:./dev.db" }),
});

const DEPARTMENTS = [
  { code: "INT-A", name: "Interní klinika – oddělení A" },
  { code: "CHIR", name: "Chirurgická klinika" },
  { code: "ADM", name: "Ekonomický úsek" },
];

async function main() {
  for (const d of DEPARTMENTS) {
    await prisma.department.upsert({ where: { code: d.code }, update: d, create: d });
  }
  console.log(`Seeded ${await prisma.department.count()} departments.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
