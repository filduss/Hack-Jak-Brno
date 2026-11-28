// Seed script (synthetic data only). Run with: npm run db:seed
// Safe to re-run: workplaces are upserted (old ones nobody used are removed); the demo rounds below are deleted and recreated
// (with all their answers). Rounds an admin created by hand are left alone.
import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client";
import { MAX_TESTS_PER_AREA, START_LEVEL } from "../src/assessment/config";
import { nextLevel, shouldStopArea } from "../src/assessment/engine/staircase";
import type { StepResult } from "../src/assessment/engine/estimate";
import type { Level, Outcome } from "../src/assessment/test-types";
import { CATALOGUE, LEVEL_KEY } from "../src/assessment/tests/catalogue";
import { addDays, today } from "../src/lib/rounds";
import { followupBand } from "../src/assessment/followup";
import { scoreAreas } from "../src/assessment/scoring";

const prisma = new PrismaClient({
  adapter: new PrismaBetterSqlite3({ url: process.env.DATABASE_URL ?? "file:./dev.db" }),
});

// Workplaces employees can pick (pracoviště), as given by the organisers. Codes are stable ids.
const WORKPLACES = [
  { code: "AMB", name: "Ambulance" },
  { code: "KLIN", name: "Klinické pracoviště (obecně)" },
  { code: "LUZ", name: "Lůžkové oddělení" },
  { code: "LAB", name: "Laboratoř / patologie" },
  { code: "URG", name: "Urgentní / centrální příjem" },
  { code: "SAL", name: "Operační sály" },
  { code: "POJ", name: "Zdravotní pojišťovny / účtování" },
  { code: "RAD", name: "Radiologie / zobrazovací metody" },
  { code: "TRF", name: "Transfuzní a tkáňové oddělení" },
  { code: "BO", name: "Back-office (ekonomika, personalistika, sklad)" },
];

// Position group per workplace for the synthetic people: [medical, nonmedical] shares, the rest administrative.
const ROLE_MIX: Record<string, [number, number]> = {
  LUZ: [0.25, 0.7],
  SAL: [0.3, 0.65],
  RAD: [0.3, 0.65],
  URG: [0.3, 0.65],
  BO: [0, 0.05],
};

function pickRole(random: () => number, workplace: string) {
  const [medical, nonmedical] = ROLE_MIX[workplace] ?? [0.3, 0.6];
  const roll = random();
  return roll < medical ? "medical" : roll < medical + nonmedical ? "nonmedical" : "administrative";
}

// pCorrect: average chance to solve an Intermediate (L2) test; each person varies around it.
type Group = { workplace: string; people: number; pCorrect: number };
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
      { workplace: "LUZ", people: 12, pCorrect: 0.42 },
      { workplace: "SAL", people: 8, pCorrect: 0.5 },
      { workplace: "BO", people: 6, pCorrect: 0.65 },
      { workplace: "RAD", people: 3, pCorrect: 0.5 },
    ],
    level0NotPassed: 4,
  },
  {
    name: "Léto 2026",
    code: "LETO26",
    startDate: "2026-06-08",
    endDate: "2026-06-21",
    groups: [
      { workplace: "LUZ", people: 14, pCorrect: 0.52 },
      { workplace: "SAL", people: 9, pCorrect: 0.58 },
      { workplace: "BO", people: 7, pCorrect: 0.7 },
      { workplace: "URG", people: 5, pCorrect: 0.45 },
      { workplace: "RAD", people: 2, pCorrect: 0.55 },
    ],
    level0NotPassed: 3,
  },
  {
    name: "Podzim 2026",
    code: "PODZIM26",
    startDate: "2026-10-05",
    endDate: "2026-10-18",
    endedAt: new Date("2026-10-16T14:00:00Z"), // ended early by the admin
    groups: [
      { workplace: "LUZ", people: 15, pCorrect: 0.62 },
      { workplace: "SAL", people: 10, pCorrect: 0.66 },
      { workplace: "BO", people: 6, pCorrect: 0.78 },
      { workplace: "URG", people: 6, pCorrect: 0.55 },
      { workplace: "RAD", people: 4, pCorrect: 0.6 },
    ],
    level0NotPassed: 2,
  },
  {
    name: "Zima 2026",
    code: "DEMO",
    startDate: addDays(now, -2),
    endDate: addDays(now, 11),
    groups: [
      { workplace: "LUZ", people: 4, pCorrect: 0.65 },
      { workplace: "SAL", people: 3, pCorrect: 0.7 },
    ],
    level0NotPassed: 1,
  },
  { name: "Jaro 2027", code: "JARO27", startDate: "2027-03-01", endDate: "2027-03-14", groups: [], level0NotPassed: 0 },
];

// Some areas are harder than others (area id -> shift in the chance to solve its task).
const AREA_SHIFT: Record<number, number> = { 1: 0.1, 2: 0, 3: -0.1, 4: -0.15, 5: 0.05 };

// Small deterministic PRNG so the demo looks the same after every reset.
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

/** Each level up makes a test this much harder to solve. */
const LEVEL_STEP = 0.2;

/**
 * One synthetic adaptive run, walked through the real staircase: per area start at START_LEVEL,
 * solve with a chance that falls with the level, stop by the engine's own rules.
 */
function simulateRun(random: () => number, ability: number) {
  const answers = [];
  for (const area of [1, 2, 3, 4, 5] as const) {
    const history: StepResult[] = [];
    let level: Level = START_LEVEL;
    while (!shouldStopArea(history, MAX_TESTS_PER_AREA)) {
      const test = CATALOGUE.find((t) => t.area === area && t.level === level)!;
      const pSolve = ability + (AREA_SHIFT[area] ?? 0) - (level - 2) * LEVEL_STEP;
      const roll = random();
      const outcome: Outcome = roll < pSolve * 0.75 ? "pass" : roll < pSolve ? "ok" : "fail";
      history.push({ level, outcome });
      answers.push({
        seq: answers.length,
        taskId: test.id,
        area,
        competence: test.competence,
        level: LEVEL_KEY[level],
        outcome,
        durationMs: Math.round(8_000 + random() * 20_000),
      });
      level = nextLevel(level, outcome);
    }
  }
  return answers;
}

/** A moment inside the round, before it stopped (and before now for the running round). */
function momentIn(r: SeedRound, i: number): Date {
  const start = new Date(`${r.startDate}T07:00:00Z`).getTime();
  const stop = Math.min(r.endedAt?.getTime() ?? new Date(`${r.endDate}T15:00:00Z`).getTime(), Date.now() - 3_600_000);
  return new Date(start + ((stop - start) * (i + 1)) / 60);
}

// Synthetic questionnaire answers (Feedback / MentorVolunteer). Invented names and texts only.
const COMMENTS = [
  "Bylo to rychlejší, než jsem čekala.",
  "Úloha s grafem mi dala zabrat, ale dávala smysl.",
  "Uvítal bych kratší školení přímo na oddělení.",
  "Nevím, kdy přesně nový systém přijde. Rád bych to věděl dřív.",
  "Pěkně vysvětlené, díky.",
  "Na dotykové obrazovce se mi lépe pracovalo než s myší.",
  "Chtěla bych školení v malé skupině s kolegy.",
];
const MENTOR_NAMES = ["Alena Vymyšlená", "Tomáš Ukázkový", "Iveta Testová", "Marek Příkladný", "Lenka Smyšlená"];
const FEELINGS = ["looking_forward", "calm", "some_worries", "some_worries", "big_worries", "unsure"];

async function seedFollowup(
  random: () => number,
  roundId: string,
  workplaceId: string,
  answers: ReturnType<typeof simulateRun>,
) {
  if (random() > 0.7) return; // some people skip the questionnaire
  const band = followupBand(scoreAreas(answers));
  const pick = <T,>(list: T[]) => list[Math.floor(random() * list.length)];
  await prisma.feedback.create({
    data: {
      roundId,
      band,
      changeFeeling: band === "support" && random() < 0.8 ? pick(FEELINGS) : null,
      rating: random() < 0.9 ? 3 + Math.floor(random() * 3) - (random() < 0.15 ? 1 : 0) : null,
      comment: random() < 0.25 ? pick(COMMENTS) : null,
    },
  });
  if (band === "share" && random() < 0.6) {
    await prisma.mentorVolunteer.create({ data: { roundId, workplaceId, name: pick(MENTOR_NAMES) } });
  }
}

async function main() {
  for (const w of WORKPLACES) {
    await prisma.workplace.upsert({ where: { code: w.code }, update: { name: w.name }, create: w });
  }

  await prisma.round.deleteMany({ where: { code: { in: ROUNDS.map((r) => r.code) } } });

  // Drop workplaces that are no longer in the list (e.g. the earlier placeholders), unless real
  // answers still point at them: those stay so no result loses its workplace.
  const stale = await prisma.workplace.findMany({
    where: { code: { notIn: WORKPLACES.map((w) => w.code) } },
    include: { _count: { select: { attempts: true } } },
  });
  for (const w of stale) {
    if (w._count.attempts === 0) await prisma.workplace.delete({ where: { id: w.id } });
    else console.warn(`Kept old workplace "${w.name}": ${w._count.attempts} attempt(s) still use it.`);
  }
  const workplaceId = Object.fromEntries((await prisma.workplace.findMany()).map((w) => [w.code, w.id]));

  const random = rng(42);
  const followupRandom = rng(7); // separate stream, so the assessment data stays as before
  let people = 0;
  for (const r of ROUNDS) {
    const round = await prisma.round.create({
      data: { name: r.name, code: r.code, startDate: r.startDate, endDate: r.endDate, endedAt: r.endedAt },
    });
    let i = 0;
    for (const group of r.groups) {
      for (let k = 0; k < group.people; k++, i++, people++) {
        const finishedAt = momentIn(r, i);
        const role = pickRole(random, group.workplace);
        const answers = simulateRun(random, group.pCorrect + (random() - 0.5) * 0.3);
        await prisma.participant.create({
          data: {
            roundId: round.id,
            createdAt: new Date(finishedAt.getTime() - 8 * 60_000),
            level0Status: "passed",
            level0At: new Date(finishedAt.getTime() - 7 * 60_000),
            attempts: {
              create: {
                workplaceId: workplaceId[group.workplace],
                role,
                startedAt: new Date(finishedAt.getTime() - 6 * 60_000),
                finishedAt,
                followupDone: true,
                answers: { create: answers },
              },
            },
          },
        });
        await seedFollowup(followupRandom, round.id, workplaceId[group.workplace], answers);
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
