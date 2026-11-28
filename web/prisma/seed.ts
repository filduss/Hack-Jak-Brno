// Seed script (synthetic data only). Run with: npm run db:seed
// Safe to re-run: workplaces are upserted (old ones nobody used are removed); the demo rounds below are deleted and recreated
// (with all their answers). Rounds an admin created by hand are left alone.
import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { AREAS } from "../src/assessment/areas";
import { answersForLevel, DEMO_PROFILES, levelsForGroup } from "../src/lib/emram/demo-data";
import { addDays, today } from "../src/lib/rounds";
import { followupBand } from "../src/assessment/followup";
import { scoreAreas } from "../src/assessment/scoring";
import { createAdapter } from "../src/lib/db-adapter";
import type { Device } from "../src/lib/devices";

const prisma = new PrismaClient({ adapter: createAdapter() });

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

// Every group follows its workplace profile in src/lib/emram/demo-data.ts (one level per person and
// area, so the stage ladder is guaranteed). `behind`: percentage points of people one level lower
// than the profile, so older rounds look weaker and the trend improves.
type Group = { workplace: string; people: number; behind: number; device?: Device };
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
// RAD stays below MIN_GROUP_SIZE on desktop (and BO on mobile) to show suppression in the workplace table.
const ROUNDS: SeedRound[] = [
  {
    name: "Jaro 2026",
    code: "JARO26",
    startDate: "2026-03-02",
    endDate: "2026-03-15",
    groups: [
      { workplace: "LUZ", people: 12, behind: 20 },
      { workplace: "SAL", people: 8, behind: 20 },
      { workplace: "BO", people: 6, behind: 20 },
      { workplace: "RAD", people: 3, behind: 20 },
      { workplace: "LUZ", people: 6, behind: 50, device: "mobile" },
      { workplace: "SAL", people: 5, behind: 50, device: "mobile" },
      { workplace: "BO", people: 2, behind: 50, device: "mobile" },
    ],
    level0NotPassed: 4,
  },
  {
    name: "Léto 2026",
    code: "LETO26",
    startDate: "2026-06-08",
    endDate: "2026-06-21",
    groups: [
      { workplace: "LUZ", people: 14, behind: 10 },
      { workplace: "SAL", people: 9, behind: 10 },
      { workplace: "BO", people: 7, behind: 10 },
      { workplace: "URG", people: 5, behind: 10 },
      { workplace: "RAD", people: 2, behind: 10 },
      { workplace: "LUZ", people: 6, behind: 40, device: "mobile" },
      { workplace: "SAL", people: 5, behind: 40, device: "mobile" },
      { workplace: "BO", people: 2, behind: 40, device: "mobile" },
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
    // RAD hidden (see src/lib/emram/demo-data.ts). Phone groups use a separate stream below.
    groups: [
      ...DEMO_PROFILES.map((p) => ({ workplace: p.workplace, people: p.people, behind: 0 })),
      { workplace: "LUZ", people: 7, behind: 30, device: "mobile" },
      { workplace: "SAL", people: 5, behind: 30, device: "mobile" },
      { workplace: "BO", people: 2, behind: 30, device: "mobile" },
    ],
    level0NotPassed: 2,
  },
  {
    name: "Zima 2026",
    code: "DEMO",
    startDate: addDays(now, -2),
    endDate: addDays(now, 11),
    groups: [
      { workplace: "LUZ", people: 4, behind: 0 },
      { workplace: "SAL", people: 3, behind: 0 },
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
  answers: Parameters<typeof scoreAreas>[0],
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
  const mobileRandom = rng(123); // separate stream, so the existing desktop demo data stays as before
  const followupRandom = rng(7); // separate stream, so the assessment data stays as before
  const durationRandom = rng(99); // separate stream, so the demo levels per workplace stay unchanged
  let people = 0;
  for (const r of ROUNDS) {
    const round = await prisma.round.create({
      data: { name: r.name, code: r.code, startDate: r.startDate, endDate: r.endDate, endedAt: r.endedAt },
    });
    let i = 0;
    for (const group of r.groups) {
      const device: Device = group.device ?? "desktop";
      const stream = device === "mobile" ? mobileRandom : random;
      const profile = DEMO_PROFILES.find((p) => p.workplace === group.workplace)!;
      const levels = levelsForGroup(profile, group.people, group.behind, stream);
      for (let k = 0; k < group.people; k++, i++, people++) {
        // One round-based run per person: all level-1 answers by area, then level 2, …
        const perArea = AREAS.map(({ id }) => answersForLevel(id, levels[id][k]).map((a) => ({ ...a, area: id })));
        const answers = (["basic", "intermediate", "advanced", "highly_advanced"] as const)
          .flatMap((lvl) => perArea.flatMap((list) => list.filter((a) => a.level === lvl)))
          .map((a, seq) => ({
            ...a,
            seq,
            durationMs: Math.round(a.outcome === "pass" ? 6_000 + durationRandom() * 19_000 : 15_000 + durationRandom() * 24_000),
          }));
        const finishedAt = momentIn(r, i);
        const role = pickRole(stream, group.workplace);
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
                device,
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
