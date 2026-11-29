"use server";
// Admin server actions: login, survey rounds (create, edit, end early, delete), mentor removal.
// Every action checks the admin cookie itself; pages are not the only gate.
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  ADMIN_COOKIE,
  ADMIN_COOKIE_OPTIONS,
  demoLoginEnabled,
  isAdmin,
  newAdminSession,
  passwordMatches,
} from "@/lib/admin";
import { normalizeCode } from "@/lib/codes";
import { CODE_MAX_LENGTH, CODE_MIN_LENGTH } from "@/lib/config";
import { prisma } from "@/lib/prisma";
import { isDay, roundStatus, today } from "@/lib/rounds";
import { parseWorkplaceSelection } from "@/lib/workplaces";
import { resolveAndCreateWorkplaces } from "@/lib/workplaces-server";

export type LoginState = { error?: string };

export async function adminLogin(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const session = newAdminSession();
  if (!session || !passwordMatches(String(formData.get("password") ?? ""))) {
    return { error: "Heslo nesouhlasí." };
  }
  (await cookies()).set(ADMIN_COOKIE, session, ADMIN_COOKIE_OPTIONS);
  redirect("/admin");
}

/** Demo only (ADMIN_DEMO_LOGIN=1): into admin without signing in. The flag is checked here, not just in the UI. */
export async function adminDemoLogin() {
  const session = demoLoginEnabled() ? newAdminSession() : null;
  if (session) (await cookies()).set(ADMIN_COOKIE, session, ADMIN_COOKIE_OPTIONS);
  redirect("/admin");
}

export async function adminLogout() {
  (await cookies()).delete({ name: ADMIN_COOKIE, path: "/admin" });
  redirect("/admin");
}

export type RoundFormState = { error?: string };

const NAME_MAX = 60;

/** Reads and checks the round form. Returns the clean values or a Czech error that says how to fix it. */
async function readRound(formData: FormData, ownId?: string) {
  const name = String(formData.get("name") ?? "").trim();
  const startDate = String(formData.get("startDate") ?? "");
  const endDate = String(formData.get("endDate") ?? "");
  const code = normalizeCode(String(formData.get("code") ?? ""));

  if (!name) return { error: "Napište název průzkumu, třeba „Zima 2026“." };
  if (name.length > NAME_MAX) return { error: `Název může mít nejvýš ${NAME_MAX} znaků.` };
  if (!isDay(startDate) || !isDay(endDate)) return { error: "Vyberte datum začátku i konce." };
  if (endDate < startDate) return { error: "Konec musí být stejný den jako začátek, nebo později." };
  if (endDate < today()) return { error: "Konec musí být dnes nebo později. Proběhlý průzkum nejde založit." };
  if (code.length < CODE_MIN_LENGTH || code.length > CODE_MAX_LENGTH) {
    return { error: `Kód musí mít ${CODE_MIN_LENGTH} až ${CODE_MAX_LENGTH} písmen nebo číslic.` };
  }
  const taken = await prisma.round.findUnique({ where: { code }, select: { id: true } });
  if (taken && taken.id !== ownId) return { error: "Tento kód už má jiný průzkum. Zvolte prosím jiný." };

  return { data: { name, startDate, endDate, code } };
}

export async function createRound(_prev: RoundFormState, formData: FormData): Promise<RoundFormState> {
  if (!(await isAdmin())) redirect("/admin");
  const result = await readRound(formData);
  if (!result.data) return { error: result.error };
  const wp = parseWorkplaceSelection(formData);
  if (wp.error || !wp.selectedIds || !wp.customNames) return { error: wp.error };
  const workplaceIds = await resolveAndCreateWorkplaces(wp.selectedIds, wp.customNames);
  if (workplaceIds.length === 0) return { error: "Vyberte nebo přidejte alespoň jedno pracoviště." };

  const round = await prisma.round.create({
    data: {
      ...result.data,
      workplaces: { create: workplaceIds.map((workplaceId) => ({ workplaceId })) },
    },
    select: { id: true },
  });
  redirect(`/admin/rounds/${round.id}`);
}

export async function updateRound(_prev: RoundFormState, formData: FormData): Promise<RoundFormState> {
  if (!(await isAdmin())) redirect("/admin");
  const id = String(formData.get("id") ?? "");
  const round = await prisma.round.findUnique({ where: { id } });
  if (!round) redirect("/admin");

  const status = roundStatus(round);
  // An ended round's results are final, so only its name can change.
  if (status === "ended") {
    const name = String(formData.get("name") ?? "").trim();
    if (!name || name.length > NAME_MAX) return { error: `Napište název, nejvýš ${NAME_MAX} znaků.` };
    await prisma.round.update({ where: { id }, data: { name } });
  } else if (status === "running") {
    // Workplaces are locked once the round has started so respondents see a stable list.
    const result = await readRound(formData, id);
    if (!result.data) return { error: result.error };
    await prisma.round.update({ where: { id }, data: result.data });
  } else {
    const result = await readRound(formData, id);
    if (!result.data) return { error: result.error };
    const wp = parseWorkplaceSelection(formData);
    if (wp.error || !wp.selectedIds || !wp.customNames) return { error: wp.error };
    const workplaceIds = await resolveAndCreateWorkplaces(wp.selectedIds, wp.customNames);
    if (workplaceIds.length === 0) return { error: "Vyberte nebo přidejte alespoň jedno pracoviště." };

    await prisma.$transaction([
      prisma.round.update({ where: { id }, data: result.data }),
      prisma.roundWorkplace.deleteMany({ where: { roundId: id } }),
      prisma.roundWorkplace.createMany({
        data: workplaceIds.map((workplaceId) => ({ roundId: id, workplaceId })),
      }),
    ]);
  }
  redirect(`/admin/rounds/${id}`);
}

/** End a running round now: the code stops working and the results become visible. */
export async function endRound(formData: FormData) {
  if (!(await isAdmin())) redirect("/admin");
  const id = String(formData.get("id") ?? "");
  const round = await prisma.round.findUnique({ where: { id } });
  if (round && roundStatus(round) !== "ended") {
    await prisma.round.update({ where: { id }, data: { endedAt: new Date() } });
  }
  redirect(`/admin/rounds/${id}`);
}

/** Delete a round with all its answers (cascade). Cannot be undone. */
export async function deleteRound(formData: FormData) {
  if (!(await isAdmin())) redirect("/admin");
  const id = String(formData.get("id") ?? "");
  await prisma.round.deleteMany({ where: { id } });
  redirect("/admin");
}

/**
 * Remove one IT-mentor sign-up: how the team honours a person withdrawing their consent
 * (GDPR Art. 7(3)). The row is not linked to anyone's results, so nothing else changes.
 */
export async function removeMentor(formData: FormData) {
  if (!(await isAdmin())) redirect("/admin");
  const id = String(formData.get("id") ?? "");
  const mentor = await prisma.mentorVolunteer.findUnique({ where: { id }, select: { roundId: true } });
  if (mentor) await prisma.mentorVolunteer.delete({ where: { id } });
  redirect(mentor ? `/admin/rounds/${mentor.roundId}` : "/admin");
}
