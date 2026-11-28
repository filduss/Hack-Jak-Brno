// Server only (reads the DB). Not in actions.ts on purpose: everything exported from a
// "use server" file can be called from the browser.
import { followupBand, type FollowupBand } from "@/assessment/followup";
import { scoreAreas } from "@/assessment/scoring";
import { prisma } from "./prisma";
import { needsFollowup, type Participant } from "./session";

/** Which follow-up questions a finished run gets. Recomputed from its stored answers. */
export async function bandOfAttempt(attemptId: string): Promise<FollowupBand> {
  const answers = await prisma.answer.findMany({
    where: { attemptId },
    orderBy: { seq: "asc" },
    select: { seq: true, area: true, level: true, outcome: true },
  });
  return followupBand(scoreAreas(answers));
}

/**
 * The finished run a mentor sign-up may come from: its questionnaire is still open and it is in the "share" band.
 * Null otherwise. Used by the typed sign-up (submitFollowup) and the Microsoft one (/mentor/login, /mentor/callback).
 */
export async function mentorSignupAttempt(p: Participant | null) {
  if (!p || !needsFollowup(p)) return null;
  const attempt = p.finishedAttempts[0];
  return (await bandOfAttempt(attempt.id)) === "share" ? attempt : null;
}

/**
 * Stores a Microsoft-verified mentor sign-up. Unlinked like a typed one (round + workplace only). A second sign-in with
 * the same work e-mail in the same round (e.g. after a retake) updates that row instead of adding a duplicate.
 */
export async function saveMicrosoftMentor(data: { roundId: string; workplaceId: string; name: string; contact: string | null }) {
  const existing = data.contact
    ? await prisma.mentorVolunteer.findFirst({
        where: { roundId: data.roundId, contact: data.contact, viaMicrosoft: true },
        select: { id: true },
      })
    : null;
  if (existing) {
    await prisma.mentorVolunteer.update({
      where: { id: existing.id },
      data: { name: data.name, workplaceId: data.workplaceId },
    });
  } else {
    await prisma.mentorVolunteer.create({ data: { ...data, viaMicrosoft: true } });
  }
}
