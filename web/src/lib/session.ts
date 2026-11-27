// Participant session and flow routing. Server code only (reads cookies and the DB).
//
// The cookie holds the participant's random UUID and nothing else. It has no expiry, so the
// browser drops it when it closes: hospital computers are shared (see CLAUDE.md, privacy).
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

export const SESSION_COOKIE = "dr_session";

export type Step = "check" | "workplace" | "assessment" | "results";

export const STEP_PATH: Record<Step, string> = {
  check: "/check",
  workplace: "/workplace",
  assessment: "/assessment",
  results: "/results",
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
  const participant = await prisma.participant.findUnique({
    where: { id },
    include: {
      attempts: {
        orderBy: { startedAt: "desc" },
        select: { id: true, finishedAt: true, startedAt: true, workplaceId: true },
      },
    },
  });
  if (!participant) return null;
  const openAttempt = participant.attempts.find((a) => !a.finishedAt) ?? null;
  const finishedAttempts = participant.attempts.filter((a) => a.finishedAt);
  return { ...participant, openAttempt, finishedAttempts };
}

export type Participant = NonNullable<Awaited<ReturnType<typeof getParticipant>>>;

/**
 * Level 0 opens every run (first attempt and every retake). A pass only counts for the
 * current run: it must be newer than the last finished attempt.
 */
export function level0PassedForRun(p: Participant): boolean {
  if (p.level0Status !== "passed" || !p.level0At) return false;
  const lastFinished = p.finishedAttempts[0]?.finishedAt; // attempts are newest first
  return !lastFinished || p.level0At > lastFinished;
}

/** Where this participant belongs in the flow right now. */
export function currentStep(p: Participant): Step {
  if (p.openAttempt) return "assessment";
  if (level0PassedForRun(p)) return "workplace";
  if (p.finishedAttempts.length > 0) return "results"; // returning: see results, retake from there
  return "check";
}

const ALLOWED: Record<Step, (p: Participant) => boolean> = {
  check: (p) => !p.openAttempt && !level0PassedForRun(p),
  workplace: (p) => !p.openAttempt && level0PassedForRun(p),
  assessment: (p) => !!p.openAttempt,
  results: (p) => !p.openAttempt && p.finishedAttempts.length > 0,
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
