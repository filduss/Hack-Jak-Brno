"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, adminPassword, adminToken, isAdmin, safeEqual } from "@/lib/admin";
import { formatCode, generateCode } from "@/lib/codes";
import { prisma } from "@/lib/prisma";

export type LoginState = { error?: string };

export async function adminLogin(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const password = adminPassword();
  const given = String(formData.get("password") ?? "");
  if (!password || !safeEqual(adminToken(given), adminToken(password))) {
    return { error: "Heslo nesouhlasí." };
  }
  (await cookies()).set(ADMIN_COOKIE, adminToken(password), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/admin",
  });
  redirect("/admin");
}

export async function adminLogout() {
  (await cookies()).delete({ name: ADMIN_COOKIE, path: "/admin" });
  redirect("/admin");
}

export type CodesState = { codes?: string[]; error?: string };

const MAX_CODES_PER_BATCH = 500;

export async function createCodes(_prev: CodesState, formData: FormData): Promise<CodesState> {
  if (!(await isAdmin())) redirect("/admin");
  const count = Number(formData.get("count"));
  if (!Number.isInteger(count) || count < 1 || count > MAX_CODES_PER_BATCH) {
    return { error: `Zadejte počet od 1 do ${MAX_CODES_PER_BATCH}.` };
  }

  // Draw fresh codes until we have `count` that are not taken yet.
  const fresh = new Set<string>();
  while (fresh.size < count) {
    const batch = Array.from({ length: count - fresh.size }, generateCode).filter((c) => !fresh.has(c));
    const taken = new Set(
      (await prisma.participant.findMany({ where: { code: { in: batch } }, select: { code: true } })).map(
        (p) => p.code,
      ),
    );
    for (const c of batch) if (!taken.has(c)) fresh.add(c);
  }
  await prisma.participant.createMany({ data: [...fresh].map((code) => ({ code })) });
  return { codes: [...fresh].map(formatCode) };
}
