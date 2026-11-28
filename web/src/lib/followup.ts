// Server only (reads the DB). Not in actions.ts on purpose: everything exported from a
// "use server" file can be called from the browser.
import { followupBand, type FollowupBand } from "@/assessment/followup";
import { scoreAreas } from "@/assessment/scoring";
import { prisma } from "./prisma";

/** Which follow-up questions a finished run gets. Recomputed from its stored answers. */
export async function bandOfAttempt(attemptId: string): Promise<FollowupBand> {
  const answers = await prisma.answer.findMany({
    where: { attemptId },
    orderBy: { seq: "asc" },
    select: { seq: true, area: true, level: true, outcome: true },
  });
  return followupBand(scoreAreas(answers));
}
