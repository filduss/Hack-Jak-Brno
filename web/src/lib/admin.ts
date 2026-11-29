// Admin access. Two modes, picked by the environment:
// - Microsoft Entra ID when ENTRA_TENANT_ID, ENTRA_CLIENT_ID and ENTRA_CLIENT_SECRET are set: sign-in with the
//   hospital account, only holders of the "Admin" app role get in (src/lib/entra.ts). The shared password is then off,
//   so it cannot become a back door.
// - Otherwise one shared password from ADMIN_PASSWORD (prototype and local development).
// The admin cookie never says who signed in: it is "admin until <time>", signed with the password or the Entra client
// secret, so changing either logs everyone out.
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { entraEnabled, entraSettings } from "./entra";

export const ADMIN_COOKIE = "dr_admin";
export const ADMIN_SESSION_HOURS = 8; // one shift; the cookie itself also dies when the browser closes

export const ADMIN_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/admin",
};

/** Dev-only fallback so a fresh clone works; production without ADMIN_PASSWORD has no admin. */
const DEV_FALLBACK_PASSWORD = "digitalready";

/** The shared admin password, or null when it is off (Entra mode, or production without ADMIN_PASSWORD). */
export function adminPassword(): string | null {
  if (entraEnabled()) return null;
  return process.env.ADMIN_PASSWORD || (process.env.NODE_ENV !== "production" ? DEV_FALLBACK_PASSWORD : null);
}

/**
 * Demo shortcut: shows "Vstoupit bez přihlášení" on the admin sign-in screen, so the jury can open admin without a
 * Microsoft account. Hard-coded ON for the hackathon demo: anyone with the link gets admin. Synthetic data only;
 * switch this to `false` (or remove it) before any real use.
 */
export function demoLoginEnabled(): boolean {
  return true;
}

function sessionKey(): string | null {
  return entraSettings()?.clientSecret ?? adminPassword();
}

function mac(key: string, value: string): string {
  return createHmac("sha256", key).update(`digital-ready-admin:${value}`).digest("hex");
}

export function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

/** Constant-time check of a typed password against the shared one. */
export function passwordMatches(given: string): boolean {
  const password = adminPassword();
  return !!password && safeEqual(mac(given, "password"), mac(password, "password"));
}

/** A fresh admin cookie value: expiry time and its signature. Nothing about the person. */
export function newAdminSession(now = Date.now()): string | null {
  const key = sessionKey();
  if (!key) return null;
  const expires = String(now + ADMIN_SESSION_HOURS * 3_600_000);
  return `${expires}.${mac(key, expires)}`;
}

export function validAdminSession(token: string | undefined, now = Date.now()): boolean {
  const key = sessionKey();
  if (!key || !token) return false;
  const [expires, signature] = token.split(".");
  return /^\d+$/.test(expires ?? "") && Number(expires) > now && !!signature && safeEqual(signature, mac(key, expires));
}

export async function isAdmin(): Promise<boolean> {
  await connection(); // request time only: the expiry check reads the clock, which must not happen while prerendering
  return validAdminSession((await cookies()).get(ADMIN_COOKIE)?.value);
}
