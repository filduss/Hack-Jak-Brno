// Seed script (synthetic data only). Run with: npm run db:seed
// Safe to re-run: workplaces are upserted; the demo rounds below are deleted and recreated
// (with all their answers). Rounds an admin created by hand are left alone.
import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client";
import { AREAS } from "../src/assessment/areas";
import type { AreaLevel } from "../src/assessment/types";
import { answersForLevel, DEMO_PROFILES, levelsForGroup } from "../src/lib/emram/demo-data";
import { addDays, today } from "../src/lib/rounds";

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

// `behind`: percentage points of people one level lower than the workplace profile, so older rounds look weaker.
type Group = { workplace: string; people: number; behind: number };
type SeedRound = {
  name: string;
  code: string;
  startDate: string;
  endDate: string;
  endedAt?: Date;
  groups: Group[];
  level0NotPassed: number;
};

const now = today();

// Three past rounds that improve over time, one running (code DEMO, for trying the app) and one planned.
// RAD stays below MIN_GROUP_SIZE to show suppression in the workplace table.
const ROUNDS: SeedRound[] = [
  {
    name: "Jaro 2026",
    code: "JARO26",
    startDate: "2026-03-02",
    endDate: "2026-03-15",
    groups: [
      { workplace: "INT", people: 12, behind: 20 },
      { workplace: "CHIR", people: 8, behind: 20 },
      { workplace: "EKO", people: 6, behind: 20 },
      { workplace: "RAD", people: 3, behind: 20 },
    ],
    level0NotPassed: 4,
  },
  {
    name: "Léto 2026",
    code: "LETO26",
    startDate: "2026-06-08",
    endDate: "2026-06-21",
    groups: [
      { workplace: "INT", people: 14, behind: 10 },
      { workplace: "CHIR", people: 9, behind: 10 },
      { workplace: "EKO", people: 7, behind: 10 },
      { workplace: "URG", people: 5, behind: 10 },
      { workplace: "RAD", people: 2, behind: 10 },
    ],
    level0NotPassed: 3,
  },
  {
    name: "Podzim 2026",
    code: "PODZIM26",
    startDate: "2026-10-05",
    endDate: "2026-10-18",
    endedAt: new Date("2026-10-16T14:00:00Z"), // ended early by the admin
    // The newest ended round is the demo of the stage ladder: one workplace on each of stages 0-6,
    // RAD hidden (see src/lib/emram/demo-data.ts).
    groups: DEMO_PROFILES.map((p) => ({ workplace: p.workplace, people: p.people, behind: 0 })),
    level0NotPassed: 2,
  },
  {
    name: "Zima 2026",
    code: "DEMO",
    startDate: addDays(now, -2),
    endDate: addDays(now, 11),
    groups: [
      { workplace: "INT", people: 4, behind: 0 },
      { workplace: "CHIR", people: 3, behind: 0 },
    ],
    level0NotPassed: 1,
  },
  { name: "Jaro 2027", code: "JARO27", startDate: "2027-03-01", endDate: "2027-03-14", groups: [], level0NotPassed: 0 },
];

// Small deterministic PRNG so the demo looks the same after every reset.
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

/** A moment inside the round, before it stopped (and before now for the running round). */
function momentIn(r: SeedRound, i: number): Date {
  const start = new Date(`${r.startDate}T07:00:00Z`).getTime();
  const stop = Math.min(r.endedAt?.getTime() ?? new Date(`${r.endDate}T15:00:00Z`).getTime(), Date.now() - 3_600_000);
  return new Date(start + ((stop - start) * (i + 1)) / 60);
}

async function main() {
  for (const w of WORKPLACES) {
    await prisma.workplace.upsert({ where: { code: w.code }, update: { name: w.name }, create: w });
  }
  const workplaceId = Object.fromEntries((await prisma.workplace.findMany()).map((w) => [w.code, w.id]));

  await prisma.round.deleteMany({ where: { code: { in: ROUNDS.map((r) => r.code) } } });

  const random = rng(42);
  let people = 0;
  for (const r of ROUNDS) {
    const round = await prisma.round.create({
      data: { name: r.name, code: r.code, startDate: r.startDate, endDate: r.endDate, endedAt: r.endedAt },
    });
    let i = 0;
    for (const group of r.groups) {
      const profile = DEMO_PROFILES.find((p) => p.workplace === group.workplace)!;
      const levels = levelsForGroup(profile, group.people, group.behind, random);
      for (let k = 0; k < group.people; k++, i++, people++) {
        const answers = AREAS.flatMap(({ id }) =>
          answersForLevel(id, levels[id][k] as AreaLevel).map((a) => ({
            ...a,
            area: id,
            competence: `${id}.1`, // stored for task tuning only
            durationMs: Math.round(20_000 + random() * 40_000),
          })),
        );
        const finishedAt = momentIn(r, i);
        await prisma.participant.create({
          data: {
            roundId: round.id,
            createdAt: new Date(finishedAt.getTime() - 8 * 60_000),
            level0Status: "passed",
            level0At: new Date(finishedAt.getTime() - 7 * 60_000),
            attempts: {
              create: {
                workplaceId: workplaceId[group.workplace],
                startedAt: new Date(finishedAt.getTime() - 6 * 60_000),
                finishedAt,
                answers: { create: answers },
              },
            },
          },
        });
      }
    }
    for (let k = 0; k < r.level0NotPassed; k++, i++, people++) {
      const at = momentIn(r, i);
      await prisma.participant.create({
        data: { roundId: round.id, createdAt: at, level0Status: "not_passed", level0At: at },
      });
    }
  }

  console.log(
    `Seeded ${WORKPLACES.length} workplaces, ${ROUNDS.length} rounds (try code DEMO), ${people} synthetic people.`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
