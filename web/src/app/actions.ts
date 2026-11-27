"use server";
// Server actions for the employee flow: code -> Level 0 -> workplace -> assessment -> results.
// Every action re-reads the session; nothing from the client is trusted beyond its own answer.
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { normalizeCode } from "@/lib/codes";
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
import { findTaskSpec } from "@/assessment/plan";
import type { Outcome } from "@/assessment/types";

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

const OUTCOMES: Outcome[] = ["correct", "partially_correct", "wrong", "timeout", "skipped"];

export async function recordAnswer(input: { taskId: string; outcome: Outcome; durationMs: number }) {
  const p = await getParticipant();
  if (!p?.openAttempt || !p.roundOpen) return { ok: false as const };
  const spec = findTaskSpec(input.taskId);
  if (!spec || !OUTCOMES.includes(input.outcome)) return { ok: false as const };

  const durationMs = Math.max(0, Math.min(Math.round(Number(input.durationMs) || 0), 60 * 60 * 1000));
  const data = {
    area: spec.area,
    competence: spec.competence,
    level: spec.level,
    outcome: input.outcome,
    durationMs,
  };
  await prisma.answer.upsert({
    where: { attemptId_taskId: { attemptId: p.openAttempt.id, taskId: spec.id } },
    create: { attemptId: p.openAttempt.id, taskId: spec.id, ...data },
    update: data,
  });
  return { ok: true as const };
}

export async function finishAttempt() {
  const p = await getParticipant();
  if (!p) redirect("/");
  // After the round ends nothing more is recorded: its results are final once the admin sees them.
  if (!p.roundOpen) redirect(STEP_PATH[currentStep(p)]);
  if (p.openAttempt) {
    await prisma.attempt.update({ where: { id: p.openAttempt.id }, data: { finishedAt: new Date() } });
  }
  redirect("/results");
}

export async function logout() {
  await clearSession();
  redirect("/");
}
