// Sign-in to /admin with Microsoft Entra ID (the hospital's Microsoft 365 accounts): OpenID Connect code flow with PKCE.
//
// Who may enter is decided in Entra, not here. The hospital's IT gives the app role ENTRA_ADMIN_ROLE ("Admin") to the
// chosen people or to a group; everyone else is turned away. We ask only for the "openid" scope, so the token carries
// no name or e-mail, and we store nothing about the person: after the role check the admin cookie only says
// "admin until <time>" (src/lib/admin.ts). Setup for IT: web/README.md → Admin sign-in with Microsoft Entra ID.
import * as oidc from "openid-client";

export type EntraSettings = { tenantId: string; clientId: string; clientSecret: string; adminRole: string };

/** Entra settings from the environment, or null when they are not all set (then admin uses the shared password). */
export function entraSettings(): EntraSettings | null {
  const tenantId = process.env.ENTRA_TENANT_ID?.trim();
  const clientId = process.env.ENTRA_CLIENT_ID?.trim();
  const clientSecret = process.env.ENTRA_CLIENT_SECRET?.trim();
  if (!tenantId || !clientId || !clientSecret) return null;
  return { tenantId, clientId, clientSecret, adminRole: process.env.ENTRA_ADMIN_ROLE?.trim() || "Admin" };
}

export function entraEnabled(): boolean {
  return entraSettings() !== null;
}

/** Short-lived cookie that carries the PKCE verifier, state and nonce from /admin/login to /admin/callback. */
export const FLOW_COOKIE = "dr_admin_flow";
export const FLOW_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const, // Entra comes back with a top-level GET, which still carries a lax cookie
  secure: process.env.NODE_ENV === "production",
  path: "/admin/callback",
  maxAge: 10 * 60,
};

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
export async function startLogin(redirectUri: string): Promise<{ url: URL; flow: string }> {
  const s = entraSettings();
  if (!s) throw new Error("Entra ID is not configured");
  const config = await entraConfig(s);
  const flow: Flow = { verifier: oidc.randomPKCECodeVerifier(), state: oidc.randomState(), nonce: oidc.randomNonce() };
  const url = oidc.buildAuthorizationUrl(config, {
    redirect_uri: redirectUri,
    scope: "openid", // no profile or email: we do not want to know who it is, only whether they hold the role
    code_challenge: await oidc.calculatePKCECodeChallenge(flow.verifier),
    code_challenge_method: "S256",
    state: flow.state,
    nonce: flow.nonce,
    prompt: "login", // shared hospital computers: the next person must type their own password
  });
  return { url, flow: JSON.stringify(flow) };
}

/**
 * Finish sign-in on /admin/callback. `callbackUrl` is the registered redirect URI plus the query Entra sent back.
 * Returns whether the person holds the admin role. Throws when the response is invalid (bad state, expired code…).
 */
export async function finishLogin(callbackUrl: URL, flowCookie: string): Promise<"admin" | "no-role"> {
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
  const roles = tokens.claims()?.roles;
  return Array.isArray(roles) && roles.includes(s.adminRole) ? "admin" : "no-role";
}
