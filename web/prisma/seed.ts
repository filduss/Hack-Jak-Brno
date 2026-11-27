// Seed script (synthetic data only). Run with: npm run db:seed
// Safe to re-run: workplaces are upserted, demo codes are reset to "never used",
// synthetic respondents are recreated.
import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client";
import { buildPlan } from "../src/assessment/plan";

const prisma = new PrismaClient({
  adapter: new PrismaBetterSqlite3({ url: process.env.DATABASE_URL ?? "file:./dev.db" }),
});

// PLACEHOLDER list until the hospital provides the real one.
const WORKPLACES = [
  { code: "INT", name: "Interní klinika" },
  { code: "CHIR", name: "Chirurgická klinika" },
  { code: "GPK", name: "Gynekologicko-porodnická klinika" },
  { code: "DN", name: "Dětská nemocnice" },
  { code: "ARK", name: "Anesteziologie a resuscitace" },
  { code: "URG", name: "Urgentní příjem" },
  { code: "RAD", name: "Radiologická klinika" },
  { code: "LAB", name: "Laboratoře" },
  { code: "LEK", name: "Lékárna" },
  { code: "EKO", name: "Ekonomický úsek" },
  { code: "IT", name: "Úsek informatiky" },
  { code: "OST", name: "Jiné pracoviště" },
];

// Codes for trying the app; every seed run makes them fresh again.
const DEMO_CODES = ["DEMO01", "DEMO02", "DEMO03", "DEMO04", "DEMO05"];

// Synthetic respondents per workplace and their chance to solve a task.
// RAD has 3, below MIN_GROUP_SIZE, to show suppression in the admin view.
const SYNTHETIC = [
  { workplace: "INT", people: 12, pCorrect: 0.55 },
  { workplace: "CHIR", people: 8, pCorrect: 0.7 },
  { workplace: "EKO", people: 6, pCorrect: 0.8 },
  { workplace: "RAD", people: 3, pCorrect: 0.6 },
];
const SYNTHETIC_LEVEL0_NOT_PASSED = 2;

// Small deterministic PRNG so the demo looks the same after every reset.
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

async function main() {
  for (const w of WORKPLACES) {
    await prisma.workplace.upsert({ where: { code: w.code }, update: { name: w.name }, create: w });
  }
  const workplaceId = Object.fromEntries((await prisma.workplace.findMany()).map((w) => [w.code, w.id]));

  // Demo and synthetic participants are recreated from scratch.
  const syntheticCodes = (await prisma.participant.findMany({ where: { code: { startsWith: "SYN" } } })).map(
    (p) => p.code,
  );
  await prisma.participant.deleteMany({ where: { code: { in: [...DEMO_CODES, ...syntheticCodes] } } });
  await prisma.participant.createMany({ data: DEMO_CODES.map((code) => ({ code })) });

  const random = rng(42);
  const plan = buildPlan();
  const now = Date.now();
  let n = 0;
  for (const group of SYNTHETIC) {
    for (let i = 0; i < group.people; i++) {
      n++;
      const finishedAt = new Date(now - n * 3_600_000);
      await prisma.participant.create({
        data: {
          code: `SYN${String(n).padStart(3, "0")}`,
          firstUsedAt: finishedAt,
          level0Status: "passed",
          level0At: finishedAt,
          attempts: {
            create: {
              workplaceId: workplaceId[group.workplace],
              startedAt: new Date(finishedAt.getTime() - 6 * 60_000),
              finishedAt,
              answers: {
                create: plan.map((t) => ({
                  taskId: t.id,
                  area: t.area,
                  competence: t.competence,
                  level: t.level,
                  outcome: random() < group.pCorrect ? "correct" : "wrong",
                  durationMs: Math.round(20_000 + random() * 40_000),
                })),
              },
            },
          },
        },
      });
    }
  }
  for (let i = 0; i < SYNTHETIC_LEVEL0_NOT_PASSED; i++) {
    n++;
    await prisma.participant.create({
      data: {
        code: `SYN${String(n).padStart(3, "0")}`,
        firstUsedAt: new Date(),
        level0Status: "not_passed",
        level0At: new Date(),
      },
    });
  }

  console.log(
    `Seeded ${WORKPLACES.length} workplaces, demo codes ${DEMO_CODES.join(", ")}, ${n} synthetic respondents.`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
