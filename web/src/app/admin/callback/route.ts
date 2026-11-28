// GET /admin/callback: Microsoft Entra ID sends the browser back here. Checks the response and the "Admin" app role,
// then sets the admin cookie, which holds only an expiry time (src/lib/admin.ts). Nothing about the person is stored.
import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, ADMIN_COOKIE_OPTIONS, newAdminSession } from "@/lib/admin";
import { FLOW_COOKIE, FLOW_COOKIE_OPTIONS, finishAdminLogin } from "@/lib/entra";

export async function GET(request: NextRequest) {
  const flow = request.cookies.get(FLOW_COOKIE)?.value;
  // The registered redirect URI plus Entra's query, so the token request repeats the exact same redirect_uri.
  const callbackUrl = new URL(`/admin/callback${request.nextUrl.search}`, request.nextUrl.origin);

  let outcome: "admin" | "no-role" | "failed" = "failed";
  if (flow) {
    try {
      outcome = await finishAdminLogin(callbackUrl, flow);
    } catch (error) {
      // Log only the reason; never tokens or claims.
      console.error("Entra sign-in failed:", error instanceof Error ? error.message : error);
    }
  }

  const session = outcome === "admin" ? newAdminSession() : null;
  const target = session ? "/admin" : `/admin/no-access?reason=${outcome === "no-role" ? "role" : "failed"}`;
  const response = NextResponse.redirect(new URL(target, request.url));
  response.cookies.set(FLOW_COOKIE, "", { ...FLOW_COOKIE_OPTIONS, maxAge: 0 });
  if (session) response.cookies.set(ADMIN_COOKIE, session, ADMIN_COOKIE_OPTIONS);
  return response;
}
