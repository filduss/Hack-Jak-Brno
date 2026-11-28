// Participant session and flow routing. Server code only (reads cookies and the DB).
//
// The cookie holds the participant's random UUID and nothing else. It has no expiry, so the
// browser drops it when it closes: hospital computers are shared (see CLAUDE.md, privacy).
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { roundStatus } from "@/lib/rounds";

export const SESSION_COOKIE = "dr_session";

export type Step = "check" | "workplace" | "assessment" | "feedback" | "results" | "closed";

export const STEP_PATH: Record<Step, string> = {
  check: "/check",
  workplace: "/workplace",
  assessment: "/assessment",
  feedback: "/feedback",
  results: "/results",
  closed: "/closed",
};

export async function setSession(participantId: string) {
  (await cookies()).set(SESSION_COOKIE, participantId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
}

export async function clearSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

/** The participant behind the session cookie with what flow routing needs, or null. */
export async function getParticipant() {
  const id = (await cookies()).get(SESSION_COOKIE)?.value;
  return id ? loadParticipant(id) : null;
}

export async function loadParticipant(id: string) {
  await connection(); // round status depends on today's date: per request, never prerendered
  const participant = await prisma.participant.findUnique({
    where: { id },
    include: {
      round: { select: { id: true, startDate: true, endDate: true, endedAt: true } },
      attempts: {
        orderBy: { startedAt: "desc" },
        select: {
          id: true,
          finishedAt: true,
          startedAt: true,
          workplaceId: true,
          role: true,
          device: true,
          followupDone: true,
        },
      },
    },
  });
  if (!participant) return null;
  const openAttempt = participant.attempts.find((a) => !a.finishedAt) ?? null;
  const finishedAttempts = participant.attempts.filter((a) => a.finishedAt);
  const roundOpen = roundStatus(participant.round) === "running";
  return { ...participant, openAttempt, finishedAttempts, roundOpen };
}

export type Participant = NonNullable<Awaited<ReturnType<typeof getParticipant>>>;

/**
 * Drops the run in progress, so the next run starts again at Level 0 and asks workplace and
 * position again: an unfinished attempt is deleted (it has no answers yet, they are saved only at
 * the end) and a Level 0 pass that no finished run used yet is forgotten. A "not_passed" result
 * stays: the admin counts it (aggregate only). Finished runs are never touched.
 */
export async function abandonRun(participantId: string) {
  await prisma.$transaction([
    prisma.attempt.deleteMany({ where: { participantId, finishedAt: null } }),
    prisma.participant.updateMany({
      where: { id: participantId, level0Status: "passed" },
      data: { level0Status: null, level0At: null },
    }),
  ]);
}

/**
 * Level 0 opens every run (first attempt and every retake). A pass only counts for the
 * current run: it must be newer than the last finished attempt.
 */
export function level0PassedForRun(p: Participant): boolean {
  if (p.level0Status !== "passed" || !p.level0At) return false;
  const lastFinished = p.finishedAttempts[0]?.finishedAt; // attempts are newest first
  return !lastFinished || p.level0At > lastFinished;
}

/**
 * The short questionnaire after the test is still open for the latest finished run. Only while
 * the round runs: once it ends nothing more is recorded and results are shown straight away.
 */
export function needsFollowup(p: Participant): boolean {
  const latest = p.finishedAttempts[0]; // newest first
  return p.roundOpen && !p.openAttempt && !!latest && !latest.followupDone;
}

/** Where this participant belongs in the flow right now. */
export function currentStep(p: Participant): Step {
  // Once the round has ended the code stops working: only your own finished result stays visible.
  if (!p.roundOpen) return p.finishedAttempts.length > 0 ? "results" : "closed";
  if (p.openAttempt) return "assessment";
  if (needsFollowup(p)) return "feedback";
  if (level0PassedForRun(p)) return "workplace";
  if (p.finishedAttempts.length > 0) return "results"; // returning: see results, retake from there
  return "check";
}

const ALLOWED: Record<Step, (p: Participant) => boolean> = {
  check: (p) => p.roundOpen && !p.openAttempt && !needsFollowup(p) && !level0PassedForRun(p),
  workplace: (p) => p.roundOpen && !p.openAttempt && level0PassedForRun(p),
  assessment: (p) => p.roundOpen && !!p.openAttempt,
  feedback: needsFollowup,
  results: (p) => p.finishedAttempts.length > 0 && (!p.openAttempt || !p.roundOpen) && !needsFollowup(p),
  closed: (p) => !p.roundOpen && p.finishedAttempts.length === 0,
};

/**
 * Page guard: returns the participant if they may see `step`, otherwise redirects
 * to the code page (no session) or to the step they belong on.
 */
export async function requireStep(step: Step): Promise<Participant> {
  const p = await getParticipant();
  if (!p) redirect("/");
  if (!ALLOWED[step](p)) redirect(STEP_PATH[currentStep(p)]);
  return p;
}
