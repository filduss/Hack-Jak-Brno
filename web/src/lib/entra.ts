// Sign-in with Microsoft Entra ID (the hospital's Microsoft 365 accounts): OpenID Connect code flow with PKCE.
// Two uses, one app registration, decided by Entra app roles that the hospital's IT assigns:
//
// - /admin (role ENTRA_ADMIN_ROLE, "Admin"): only the "openid" scope, so the token carries no name or e-mail, and we
//   store nothing about the person: after the role check the admin cookie only says "admin until <time>"
//   (src/lib/admin.ts).
// - IT mentor sign-up after the test (role ENTRA_USER_ROLE, "User", or Admin): "openid profile email", because here
//   the person wants to give us their name and work e-mail. Read once, stored in MentorVolunteer, nothing else kept.
//   Decision: docs/notes/2026-11-28-1646-filip-mentor-microsoft-sign-in.md
//
// Setup for IT: web/README.md → Sign-in with Microsoft Entra ID.
import * as oidc from "openid-client";

export type EntraSettings = {
  tenantId: string;
  clientId: string;
  clientSecret: string;
  adminRole: string;
  userRole: string;
};

/** Entra settings from the environment, or null when they are not all set (then admin uses the shared password). */
export function entraSettings(): EntraSettings | null {
  const tenantId = process.env.ENTRA_TENANT_ID?.trim();
  const clientId = process.env.ENTRA_CLIENT_ID?.trim();
  const clientSecret = process.env.ENTRA_CLIENT_SECRET?.trim();
  if (!tenantId || !clientId || !clientSecret) return null;
  return {
    tenantId,
    clientId,
    clientSecret,
    adminRole: process.env.ENTRA_ADMIN_ROLE?.trim() || "Admin",
    userRole: process.env.ENTRA_USER_ROLE?.trim() || "User",
  };
}

export function entraEnabled(): boolean {
  return entraSettings() !== null;
}

/** Short-lived cookie options for the PKCE verifier, state and nonce, sent only to the matching callback. */
function flowCookieOptions(path: string) {
  return {
    httpOnly: true,
    sameSite: "lax" as const, // Entra comes back with a top-level GET, which still carries a lax cookie
    secure: process.env.NODE_ENV === "production",
    path,
    maxAge: 10 * 60,
  };
}

/** /admin/login → /admin/callback */
export const FLOW_COOKIE = "dr_admin_flow";
export const FLOW_COOKIE_OPTIONS = flowCookieOptions("/admin/callback");

/** /mentor/login → /mentor/callback. Set only after the server checked the mentor consent box. */
export const MENTOR_FLOW_COOKIE = "dr_mentor_flow";
export const MENTOR_FLOW_COOKIE_OPTIONS = flowCookieOptions("/mentor/callback");

/** "openid" only: no name or e-mail in the token. */
export const ADMIN_SCOPE = "openid";
/** Name and work e-mail, for the mentor sign-up only. */
export const MENTOR_SCOPE = "openid profile email";

type Flow = { verifier: string; state: string; nonce: string };

let configPromise: Promise<oidc.Configuration> | null = null;

/** Discovery document of the hospital's tenant, fetched once per server instance. */
function entraConfig(s: EntraSettings): Promise<oidc.Configuration> {
  configPromise ??= oidc
    .discovery(new URL(`https://login.microsoftonline.com/${encodeURIComponent(s.tenantId)}/v2.0`), s.clientId, s.clientSecret)
    .catch((error) => {
      configPromise = null; // try again on the next sign-in
      throw error;
    });
  return configPromise;
}

/** Where to send the browser to sign in, and the flow cookie value to set meanwhile. */
export async function startLogin(redirectUri: string, scope: string): Promise<{ url: URL; flow: string }> {
  const s = entraSettings();
  if (!s) throw new Error("Entra ID is not configured");
  const config = await entraConfig(s);
  const flow: Flow = { verifier: oidc.randomPKCECodeVerifier(), state: oidc.randomState(), nonce: oidc.randomNonce() };
  const url = oidc.buildAuthorizationUrl(config, {
    redirect_uri: redirectUri,
    scope,
    code_challenge: await oidc.calculatePKCECodeChallenge(flow.verifier),
    code_challenge_method: "S256",
    state: flow.state,
    nonce: flow.nonce,
    prompt: "login", // shared hospital computers: the next person must type their own password
  });
  return { url, flow: JSON.stringify(flow) };
}

/** Checks the response Entra sent back and returns the ID token claims. Throws when it is invalid. */
async function finishLogin(callbackUrl: URL, flowCookie: string) {
  const s = entraSettings();
  if (!s) throw new Error("Entra ID is not configured");
  const flow = JSON.parse(flowCookie) as Flow;
  const config = await entraConfig(s);
  const tokens = await oidc.authorizationCodeGrant(config, callbackUrl, {
    pkceCodeVerifier: flow.verifier,
    expectedState: flow.state,
    expectedNonce: flow.nonce,
    idTokenExpected: true,
  });
  const claims: Record<string, unknown> = tokens.claims() ?? {};
  const roles = Array.isArray(claims.roles) ? claims.roles.filter((r: unknown): r is string => typeof r === "string") : [];
  return { settings: s, claims, roles, idToken: tokens.id_token };
}

/**
 * Finish sign-in on /admin/callback. `callbackUrl` is the registered redirect URI plus the query Entra sent back.
 * Returns whether the person holds the admin role. Throws when the response is invalid (bad state, expired code…).
 */
export async function finishAdminLogin(callbackUrl: URL, flowCookie: string): Promise<"admin" | "no-role"> {
  const { settings, roles } = await finishLogin(callbackUrl, flowCookie);
  return roles.includes(settings.adminRole) ? "admin" : "no-role";
}

export type MentorLogin =
  | { status: "ok"; name: unknown; email: unknown; idToken?: string }
  | { status: "no-role"; idToken?: string };

/**
 * Finish the mentor sign-in on /mentor/callback. Any staff member with the User (or Admin) role may sign up.
 * Returns only the display name and the work e-mail (`email` when the account has one, otherwise `preferred_username`,
 * the sign-in name, in Microsoft 365 usually the e-mail address), plus the ID token for the sign-out right after.
 * No ids or other claims leave this function.
 */
export async function finishMentorLogin(callbackUrl: URL, flowCookie: string): Promise<MentorLogin> {
  const { settings, claims, roles, idToken } = await finishLogin(callbackUrl, flowCookie);
  if (!roles.includes(settings.userRole) && !roles.includes(settings.adminRole)) return { status: "no-role", idToken };
  const email = typeof claims.email === "string" && claims.email.trim() ? claims.email : claims.preferred_username;
  return { status: "ok", name: claims.name, email, idToken }; // cleaned by mentorFromAccount
}

/**
 * Microsoft sign-out URL that returns to `postLogoutRedirectUri` (must be registered as a redirect URI in Entra).
 * Used after the mentor sign-in: hospital computers are shared, so the Microsoft session must not stay open in the
 * browser for the next person. Null when it cannot be built; then the caller skips the sign-out.
 */
export async function signOutUrl(idToken: string | undefined, postLogoutRedirectUri: string): Promise<URL | null> {
  const s = entraSettings();
  if (!s) return null;
  try {
    const config = await entraConfig(s);
    return oidc.buildEndSessionUrl(config, {
      post_logout_redirect_uri: postLogoutRedirectUri,
      ...(idToken ? { id_token_hint: idToken } : {}),
    });
  } catch {
    return null;
  }
}
