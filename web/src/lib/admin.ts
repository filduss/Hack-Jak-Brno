// Admin access for the prototype: one shared password from ADMIN_PASSWORD.
// The cookie holds an HMAC of the password, so changing the password logs everyone out.
// Replace with the hospital's SSO before any real use.
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "dr_admin";

/** Dev-only fallback so a fresh clone works; production without ADMIN_PASSWORD has no admin. */
const DEV_FALLBACK_PASSWORD = "digitalready";

export function adminPassword(): string | null {
  return process.env.ADMIN_PASSWORD || (process.env.NODE_ENV !== "production" ? DEV_FALLBACK_PASSWORD : null);
}

export function adminToken(password: string): string {
  return createHmac("sha256", password).update("digital-ready-admin").digest("hex");
}

export function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

export async function isAdmin(): Promise<boolean> {
  const password = adminPassword();
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  return !!password && !!token && safeEqual(token, adminToken(password));
}
