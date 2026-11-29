// Loads a round's results for the admin. Server only. Output is aggregate-only (see aggregate.ts).
import { connection } from "next/server";
import { scoreAreas } from "@/assessment/scoring";
import {
  latestPerParticipant,
  summarizeAreaLevels,
  summarizeRound,
  summarizeWorkplaces,
  type LatestResult,
} from "./aggregate";
import { MIN_GROUP_SIZE } from "./config";
import { DEVICES, type Device } from "./devices";
import { summarizeFeedback } from "./feedback-summary";
import { summarizeTasks } from "./focus";
import { summarizeReadiness } from "./emram/evaluate";
import { prisma } from "./prisma";
import { roundStatus, type RoundStatus } from "./rounds";
import { workplacesForRoundReport } from "./workplaces-server";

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

/** Each person's latest finished attempt on that device in the round, with its answers. Server only, never shown as is. */
async function latestAttempts(roundId: string, device: Device) {
  const attempts = await prisma.attempt.findMany({
    where: { finishedAt: { not: null }, device, participant: { roundId } },
    orderBy: { finishedAt: "desc" },
    select: {
      participantId: true,
      workplaceId: true,
      workplaces: { select: { workplaceId: true } },
      answers: { orderBy: { seq: "asc" }, select: { seq: true, taskId: true, area: true, level: true, outcome: true } },
    },
  });
  return latestPerParticipant(attempts);
}

/** All workplaces of an attempt. Attempts from before several were allowed have only workplaceId. */
function workplaceIdsOf(a: { workplaceId: string; workplaces: { workplaceId: string }[] }): string[] {
  return [...new Set([a.workplaceId, ...a.workplaces.map((w) => w.workplaceId)])];
}

async function latestResults(roundId: string, device: Device): Promise<LatestResult[]> {
  return (await latestAttempts(roundId, device)).map((a) => ({
    workplaceIds: workplaceIdsOf(a),
    scores: scoreAreas(a.answers),
  }));
}

/** Whole-round summary for one device part (for comparisons across rounds). */
export async function roundSummary(roundId: string, device: Device) {
  return summarizeRound(await latestResults(roundId, device));
}

/** Finished people per part of an ended round; null when below MIN_GROUP_SIZE (the exact small count is not shown). */
export async function partSizes(roundId: string): Promise<Record<Device, number | null>> {
  const [desktop, mobile] = await Promise.all(DEVICES.map((d) => roundSummary(roundId, d)));
  return {
    desktop: desktop.suppressed ? null : desktop.respondents,
    mobile: mobile.suppressed ? null : mobile.respondents,
  };
}

/** Everything the round tab shows for one device part once the round has ended. */
export async function roundResults(roundId: string, device: Device) {
  const [attempts, level0NotPassed] = await Promise.all([
    latestAttempts(roundId, device),
    prisma.participant.count({ where: { roundId, level0Status: "not_passed" } }),
  ]);
  const results = attempts.map((a) => ({ workplaceIds: workplaceIdsOf(a), scores: scoreAreas(a.answers) }));
  const workplaces = await workplacesForRoundReport(
    roundId,
    results.flatMap((r) => r.workplaceIds),
  );
  const summary = summarizeRound(results);
  return {
    summary,
    areaLevels: summary.suppressed ? {} : summarizeAreaLevels(results),
    // Per-task counts over the whole part (never per workplace), each hidden below MIN_GROUP_SIZE.
    tasks: summarizeTasks(attempts.map((a) => a.answers)),
    level0NotPassed,
    workplaces: summarizeWorkplaces(workplaces, results),
  };
}

/** Questionnaire answers of a round, aggregated. Ordered by random id: no order to link back. */
export async function roundFeedback(roundId: string) {
  const rows = await prisma.feedback.findMany({
    where: { roundId },
    orderBy: { id: "asc" },
    select: { band: true, changeFeeling: true, rating: true, comment: true },
  });
  return summarizeFeedback(rows);
}

/**
 * People who signed up as IT mentors themselves: name typed on purpose, or taken from their Microsoft work account
 * when they signed in at the mentor step (viaMicrosoft). By workplace, then name.
 */
export async function roundMentors(roundId: string) {
  const rows = await prisma.mentorVolunteer.findMany({
    where: { roundId },
    select: { id: true, name: true, contact: true, viaMicrosoft: true, workplace: { select: { name: true } } },
  });
  return rows
    .map((r) => ({
      id: r.id,
      name: r.name,
      contact: r.contact,
      viaMicrosoft: r.viaMicrosoft,
      workplace: r.workplace.name,
    }))
    .sort((a, b) => a.workplace.localeCompare(b.workplace, "cs") || a.name.localeCompare(b.name, "cs"));
}

/**
 * Readiness stages of an ended round (plan: plans/admin-emram.md). Aggregate-only: the output holds
 * no head counts. Callers must not use it for a round that still runs.
 */
export async function roundReadiness(roundId: string, device: Device) {
  const results = await latestResults(roundId, device);
  const workplaces = await workplacesForRoundReport(
    roundId,
    results.flatMap((r) => r.workplaceIds),
  );
  return {
    suppressed: summarizeRound(results).suppressed,
    ...summarizeReadiness(workplaces, results),
  };
}

/**
 * Which version of the privacy notice the round's participants agreed to (Participant.consentVersion), for showing
 * consent (GDPR Art. 7(1)). Newest version first; a version fewer than MIN_GROUP_SIZE people agreed to has
 * `count: null` (the exact small count is not shown). `version: null` = attempts from before versions were stored.
 */
export async function roundConsentVersions(roundId: string) {
  const rows = await prisma.participant.groupBy({ by: ["consentVersion"], where: { roundId }, _count: { _all: true } });
  return rows
    .map((r) => ({ version: r.consentVersion, count: r._count._all >= MIN_GROUP_SIZE ? r._count._all : null }))
    .sort((a, b) => (b.version ?? "").localeCompare(a.version ?? ""));
}
