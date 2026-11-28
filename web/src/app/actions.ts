"use server";
// Server actions for the employee flow: code -> Level 0 -> workplace -> assessment -> results.
// Every action re-reads the session; nothing from the client is trusted beyond its own answer.
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { normalizeCode } from "@/lib/codes";
import { isRole } from "@/lib/roles";
import { formatDay, roundStatus } from "@/lib/rounds";
import {
  clearSession,
  currentStep,
  getParticipant,
  level0PassedForRun,
  loadParticipant,
  setSession,
  STEP_PATH,
} from "@/lib/session";
import { MAX_TESTS_PER_AREA } from "@/assessment/config";
import { catalogueEntry, LEVEL_KEY } from "@/assessment/tests/catalogue";

export type FormState = { error?: string };

export async function enterCode(_prev: FormState, formData: FormData): Promise<FormState> {
  const code = normalizeCode(String(formData.get("code") ?? ""));
  if (code.length === 0) return { error: "Napište prosím svůj kód." };

  const round = await prisma.round.findUnique({ where: { code } });
  if (!round) return { error: "Tento kód neznáme. Zkontrolujte ho prosím a zkuste to znovu." };
  const status = roundStatus(round);
  if (status === "planned") return { error: `Průzkum začíná ${formatDay(round.startDate)}. Přijďte prosím potom.` };
  if (status === "ended") return { error: "Tento průzkum už skončil. Děkujeme, že jste chtěli pomoct." };

  // Same browser, same round: continue where you were. Otherwise a new anonymous session.
  const current = await getParticipant();
  const id =
    current?.roundId === round.id
      ? current.id
      : (await prisma.participant.create({ data: { roundId: round.id } })).id;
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

export async function chooseWorkplace(_prev: FormState, formData: FormData): Promise<FormState> {
  const p = await getParticipant();
  if (!p) redirect("/");
  if (!p.roundOpen || p.openAttempt || !level0PassedForRun(p)) redirect(STEP_PATH[currentStep(p)]);

  const workplaceId = String(formData.get("workplaceId") ?? "");
  const workplace = workplaceId ? await prisma.workplace.findUnique({ where: { id: workplaceId } }) : null;
  if (!workplace) return { error: "Vyberte prosím své pracoviště ze seznamu." };

  await prisma.attempt.create({ data: { participantId: p.id, workplaceId: workplace.id } });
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

const OUTCOMES = ["pass", "ok", "fail"] as const;
type EngineOutcome = (typeof OUTCOMES)[number];
/** At most MAX_TESTS_PER_AREA tests in each of the 5 areas. */
const MAX_ANSWERS = 5 * MAX_TESTS_PER_AREA;

/**
 * Stores one finished adaptive run and closes the attempt. The client sends only what we keep
 * (test id, engine outcome, duration); area, competence and level come from the catalogue.
 * Returns instead of redirecting, so the client can tell a save error from a redirect.
 */
export async function submitAssessment(
  input: { testId: string; outcome: string; durationMs: number }[],
): Promise<{ next: string } | { error: string }> {
  const p = await getParticipant();
  if (!p) return { next: "/" };
  // After the round ends nothing more is recorded: its results are final once the admin sees them.
  if (!p.roundOpen || !p.openAttempt) return { next: STEP_PATH[currentStep(p)] };
  const attemptId = p.openAttempt.id;
  // The role is saved on the intro before the tasks start; a run without it is not a valid run.
  if (!p.openAttempt.role) return { error: "Vyberte prosím své pozice a začněte znovu." };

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
    prisma.attempt.update({ where: { id: attemptId }, data: { finishedAt: new Date() } }),
  ]);
  return { next: "/results" };
}

export async function logout() {
  await clearSession();
  redirect("/");
}
