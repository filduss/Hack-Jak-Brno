import { afterEach, describe, expect, it, vi } from "vitest";
import { adminPassword, newAdminSession, passwordMatches, validAdminSession } from "./admin";

afterEach(() => vi.unstubAllEnvs());

describe("admin session", () => {
  it("accepts a fresh session and rejects it after it expires", () => {
    vi.stubEnv("ADMIN_PASSWORD", "secret-one");
    const now = Date.now();
    const token = newAdminSession(now)!;
    expect(validAdminSession(token, now + 60_000)).toBe(true);
    expect(validAdminSession(token, now + 9 * 3_600_000)).toBe(false);
  });

  it("rejects a forged or tampered cookie", () => {
    vi.stubEnv("ADMIN_PASSWORD", "secret-one");
    const token = newAdminSession()!;
    const [expires, signature] = token.split(".");
    expect(validAdminSession(`${Number(expires) + 1}.${signature}`)).toBe(false);
    expect(validAdminSession("9999999999999.abc")).toBe(false);
    expect(validAdminSession(undefined)).toBe(false);
  });

  it("logs everyone out when the password changes", () => {
    vi.stubEnv("ADMIN_PASSWORD", "secret-one");
    const token = newAdminSession()!;
    vi.stubEnv("ADMIN_PASSWORD", "secret-two");
    expect(validAdminSession(token)).toBe(false);
  });

  it("turns the shared password off when Entra ID is configured", () => {
    vi.stubEnv("ADMIN_PASSWORD", "secret-one");
    vi.stubEnv("ENTRA_TENANT_ID", "00000000-0000-0000-0000-000000000000");
    vi.stubEnv("ENTRA_CLIENT_ID", "client");
    vi.stubEnv("ENTRA_CLIENT_SECRET", "client-secret");
    expect(adminPassword()).toBeNull();
    expect(passwordMatches("secret-one")).toBe(false);
    expect(validAdminSession(newAdminSession()!)).toBe(true); // signed with the client secret instead
  });
});
