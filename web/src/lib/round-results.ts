// Loads a round's results for the admin. Server only. Output is aggregate-only (see aggregate.ts).
import { connection } from "next/server";
import { scoreAreas } from "@/assessment/scoring";
import { latestPerParticipant, summarizeRound, summarizeWorkplaces, type LatestResult } from "./aggregate";
import { summarizeReadiness } from "./emram/evaluate";
import { prisma } from "./prisma";
import { roundStatus, type RoundStatus } from "./rounds";

export const ROUND_SELECT = {
  id: true,
  name: true,
  code: true,
  startDate: true,
  endDate: true,
  endedAt: true,
} as const;

export type RoundRow = { id: string; name: string; code: string; startDate: string; endDate: string; endedAt: Date | null };

/** All rounds, newest first, with their status. */
export async function listRounds(): Promise<(RoundRow & { status: RoundStatus })[]> {
  await connection(); // status depends on today's date: compute it per request, never in a prerender
  const rounds = await prisma.round.findMany({
    orderBy: [{ startDate: "desc" }, { createdAt: "desc" }],
    select: ROUND_SELECT,
  });
  return rounds.map((r) => ({ ...r, status: roundStatus(r) }));
}

/** People who finished at least one attempt in the round. Safe to show while it runs: one number. */
export function completedCount(roundId: string) {
  return prisma.participant.count({ where: { roundId, attempts: { some: { finishedAt: { not: null } } } } });
}

async function latestResults(roundId: string): Promise<LatestResult[]> {
  const attempts = await prisma.attempt.findMany({
    where: { finishedAt: { not: null }, participant: { roundId } },
    orderBy: { finishedAt: "desc" },
    select: { participantId: true, workplaceId: true, answers: { orderBy: { seq: "asc" }, select: { seq: true, area: true, level: true, outcome: true } } },
  });
  return latestPerParticipant(attempts).map((a) => ({ workplaceId: a.workplaceId, scores: scoreAreas(a.answers) }));
}

/** Whole-round summary only (for comparisons across rounds). */
export async function roundSummary(roundId: string) {
  return summarizeRound(await latestResults(roundId));
}

/** Everything the round tab shows once the round has ended. */
export async function roundResults(roundId: string) {
  const [results, level0NotPassed, workplaces] = await Promise.all([
    latestResults(roundId),
    prisma.participant.count({ where: { roundId, level0Status: "not_passed" } }),
    prisma.workplace.findMany({ select: { id: true, name: true } }),
  ]);
  return {
    summary: summarizeRound(results),
    level0NotPassed,
    workplaces: summarizeWorkplaces(
      workplaces.sort((a, b) => a.name.localeCompare(b.name, "cs")),
      results,
    ),
  };
}

/**
 * Readiness stages of an ended round (plan: plans/admin-emram.md). Aggregate-only: the output holds
 * no head counts. Callers must not use it for a round that still runs.
 */
export async function roundReadiness(roundId: string) {
  const [results, workplaces] = await Promise.all([
    latestResults(roundId),
    prisma.workplace.findMany({ select: { id: true, name: true } }),
  ]);
  return {
    suppressed: summarizeRound(results).suppressed,
    ...summarizeReadiness(workplaces.sort((a, b) => a.name.localeCompare(b.name, "cs")), results),
  };
}
