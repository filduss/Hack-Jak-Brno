"use server";
// Server actions for the employee flow: code -> Level 0 -> workplace -> assessment -> feedback -> results.
// Every action re-reads the session; nothing from the client is trusted beyond its own answer.
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { normalizeCode } from "@/lib/codes";
import { isDevice } from "@/lib/devices";
import { isRole } from "@/lib/roles";
import { formatDay, roundStatus } from "@/lib/rounds";
import {
  abandonRun,
  clearSession,
  currentStep,
  getParticipant,
  level0PassedForRun,
  loadParticipant,
  needsFollowup,
  setSession,
  STEP_PATH,
} from "@/lib/session";
import { MAX_TESTS } from "@/assessment/config";
import { catalogueEntry, LEVEL_KEY } from "@/assessment/tests/catalogue";
import { bandOfAttempt } from "@/lib/followup";
import { hasFeedback, parseFollowupInput, type FollowupInput } from "@/lib/followup-input";
import { CONSENT_VERSION, hasConsent } from "@/lib/consent";
import { workplacesForRoundSelection } from "@/lib/workplaces-server";

export type FormState = { error?: string; field?: "code" | "consent" };

export async function enterCode(_prev: FormState, formData: FormData): Promise<FormState> {
  const code = normalizeCode(String(formData.get("code") ?? ""));
  if (code.length === 0) return { error: "Napište prosím svůj kód." };

  const round = await prisma.round.findUnique({ where: { code } });
  if (!round) return { error: "Tento kód neznáme. Zkontrolujte ho prosím a zkuste to znovu." };
  const status = roundStatus(round);
  if (status === "planned") return { error: `Průzkum začíná ${formatDay(round.startDate)}. Přijďte prosím potom.` };
  if (status === "ended") return { error: "Tento průzkum už skončil. Děkujeme, že jste chtěli pomoct." };
  // Consent to take part (GDPR Art. 6(1)(a)); the client checkbox alone is not enough.
  if (!hasConsent(formData)) {
    return { field: "consent", error: "Pro pokračování prosím zaškrtněte, že souhlasíte s podmínkami účasti." };
  }

  // Same browser, same round: keep the session (finished runs and results stay), but a run that was
  // left half-way is dropped, so entering the code always starts the test from Level 0.
  // Otherwise a new pseudonymous session. Either way we record which version of the notice the
  // person agreed to (Art. 7(1)).
  const current = await getParticipant();
  if (current?.roundId === round.id) await abandonRun(current.id);
  const id =
    current?.roundId === round.id
      ? (await prisma.participant.update({ where: { id: current.id }, data: { consentVersion: CONSENT_VERSION } })).id
      : (await prisma.participant.create({ data: { roundId: round.id, consentVersion: CONSENT_VERSION } })).id;
  await setSession(id);

  const p = await loadParticipant(id);
  redirect(p ? STEP_PATH[currentStep(p)] : "/");
}

/**
 * Level 0 gate result, recorded at the start of every run (first attempt and each retake).
 * Passed -> continue; not passed -> the client shows the help screen.
 */
export async function completeLevel0(passed: boolean) {
  const p = await getParticipant();
  if (!p) redirect("/");
  if (!p.roundOpen || p.openAttempt) redirect(STEP_PATH[currentStep(p)]);
  if (!level0PassedForRun(p)) {
    await prisma.participant.update({
      where: { id: p.id },
      data: { level0Status: passed ? "passed" : "not_passed", level0At: new Date() },
    });
  }
  if (passed) redirect("/workplace");
}

/**
 * Called by /workplace and /assessment when the page was not reached straight from the step before
 * it in this tab (reload, back button, new tab, typed address). The run cannot be resumed: it is
 * dropped and starts again at Level 0, with workplace and position asked again.
 */
export async function restartRun() {
  const p = await getParticipant();
  if (!p) redirect("/");
  if (p.roundOpen) await abandonRun(p.id);
  const fresh = await loadParticipant(p.id);
  redirect(fresh ? STEP_PATH[currentStep(fresh)] : "/");
}

export async function chooseWorkplace(_prev: FormState, formData: FormData): Promise<FormState> {
  const p = await getParticipant();
  if (!p) redirect("/");
  if (!p.roundOpen || p.openAttempt || !level0PassedForRun(p)) redirect(STEP_PATH[currentStep(p)]);

  // Several workplaces may be ticked; keep the order of the form, drop unknown ids, repeats, and choices outside this round.
  const wanted = [...new Set(formData.getAll("workplaceId").map(String))];
  const allowed = await workplacesForRoundSelection(p.roundId);
  const known = new Set(allowed.map((w) => w.id));
  const ids = wanted.filter((id) => known.has(id));
  if (ids.length === 0) return { error: "Vyberte prosím své pracoviště ze seznamu." };

  await prisma.attempt.create({
    data: { participantId: p.id, workplaceId: ids[0], workplaces: { create: ids.map((workplaceId) => ({ workplaceId })) } },
  });
  redirect("/assessment");
}

/**
 * Stores the position group on the open attempt (asked on the intro screen, right before the
 * tasks). Returns an error text instead of redirecting, so the intro can show it in place.
 */
export async function chooseRole(role: string): Promise<{ error?: string }> {
  const p = await getParticipant();
  if (!p) redirect("/");
  if (!p.roundOpen || !p.openAttempt) redirect(STEP_PATH[currentStep(p)]);
  if (!isRole(role)) return { error: "Vyberte prosím jednu z možností." };

  await prisma.attempt.update({ where: { id: p.openAttempt.id }, data: { role } });
  return {};
}

const OUTCOMES = ["pass", "fail"] as const;
type EngineOutcome = (typeof OUTCOMES)[number];
/** At most 5 areas × 4 levels = MAX_TESTS tests per round-based run. */
const MAX_ANSWERS = MAX_TESTS;

/**
 * Stores one finished round-based run and closes the attempt. The client sends only what we keep
 * (test id, engine outcome, duration, layout/device); area, competence and level come from the catalogue.
 * Returns instead of redirecting, so the client can tell a save error from a redirect.
 */
export async function submitAssessment(
  input: { testId: string; outcome: string; durationMs: number }[],
  device: string,
): Promise<{ next: string } | { error: string }> {
  const p = await getParticipant();
  if (!p) return { next: "/" };
  // After the round ends nothing more is recorded: its results are final once the admin sees them.
  if (!p.roundOpen || !p.openAttempt) return { next: STEP_PATH[currentStep(p)] };
  const attemptId = p.openAttempt.id;
  // The role is saved on the intro before the tasks start; a run without it is not a valid run.
  if (!p.openAttempt.role) return { error: "Vyberte prosím své pozice a začněte znovu." };
  if (!isDevice(device)) return { error: "Odpovědi se nepodařilo uložit. Zkuste to prosím znovu." };

  const rows = (Array.isArray(input) ? input : []).slice(0, MAX_ANSWERS).flatMap((r) => {
    const test = catalogueEntry(String(r?.testId));
    if (!test || !OUTCOMES.includes(r.outcome as EngineOutcome)) return [];
    return [
      {
        taskId: test.id,
        area: test.area,
        competence: test.competence,
        level: LEVEL_KEY[test.level],
        outcome: r.outcome,
        durationMs: Math.max(0, Math.min(Math.round(Number(r.durationMs) || 0), 10 * 60 * 1000)),
      },
    ];
  });
  if (rows.length === 0) return { error: "Odpovědi se nepodařilo uložit. Zkuste to prosím znovu." };

  await prisma.$transaction([
    prisma.answer.deleteMany({ where: { attemptId } }),
    prisma.answer.createMany({ data: rows.map((r, seq) => ({ attemptId, seq, ...r })) }),
    prisma.attempt.update({ where: { id: attemptId }, data: { finishedAt: new Date(), device } }),
  ]);
  return { next: "/feedback" };
}

/**
 * Stores the questionnaire after the test (also when everything was skipped: then only the
 * "done" flag is set). Answers go into rows with no link to the participant or attempt and no
 * timestamp, so they cannot be joined back to anyone's results. The SPIS answer is never sent.
 * The band is recomputed here; the mentor sign-up is accepted only for the "share" band and only
 * with its own explicit consent (GDPR Art. 7(2): a separate purpose needs a separate consent).
 */
export async function submitFollowup(raw: FollowupInput): Promise<{ next: string } | { error: string }> {
  const p = await getParticipant();
  if (!p) return { next: "/" };
  if (!needsFollowup(p)) return { next: STEP_PATH[currentStep(p)] };
  const attempt = p.finishedAttempts[0];

  const input = parseFollowupInput(raw);
  const band = await bandOfAttempt(attempt.id);
  const roundId = p.roundId;

  await prisma.$transaction([
    ...(hasFeedback(input)
      ? [
          prisma.feedback.create({
            data: {
              roundId,
              band,
              changeFeeling: band === "support" ? input.changeFeeling : null,
              rating: input.rating,
              comment: input.comment,
            },
          }),
        ]
      : []),
    ...(band === "share" && input.mentorName && input.mentorConsent
      ? [prisma.mentorVolunteer.create({
            data: { roundId, workplaceId: attempt.workplaceId, name: input.mentorName, contact: input.mentorContact },
          })]
      : []),
    prisma.attempt.update({ where: { id: attempt.id }, data: { followupDone: true } }),
  ]);
  return { next: "/results" };
}

/**
 * Withdrawal of consent (GDPR Art. 7(3)) and erasure (Art. 17): deletes this person's session
 * with all their runs and answers (cascade). Allowed at any time, also after the round ended.
 * The questionnaire and mentor rows are unlinked by design, so they cannot be found from here;
 * /privacy explains how to withdraw a mentor sign-up.
 */
export async function deleteMyData() {
  const p = await getParticipant();
  if (p) await prisma.participant.deleteMany({ where: { id: p.id } });
  await clearSession();
  redirect("/deleted");
}

export async function logout() {
  // Leaving drops a run in progress, so whoever uses this computer next starts from Level 0.
  const p = await getParticipant();
  if (p?.roundOpen) await abandonRun(p.id);
  await clearSession();
  redirect("/");
}
