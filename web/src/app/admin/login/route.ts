// GET /admin/login: start Microsoft Entra ID sign-in (only when Entra is configured, see src/lib/entra.ts).
import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_SCOPE, FLOW_COOKIE, FLOW_COOKIE_OPTIONS, entraEnabled, startLogin } from "@/lib/entra";

export async function GET(request: NextRequest) {
  if (!entraEnabled()) return NextResponse.redirect(new URL("/admin", request.url));
  try {
    const { url, flow } = await startLogin(new URL("/admin/callback", request.nextUrl.origin).href, ADMIN_SCOPE);
    const response = NextResponse.redirect(url);
    response.cookies.set(FLOW_COOKIE, flow, FLOW_COOKIE_OPTIONS);
    return response;
  } catch (error) {
    console.error("Entra sign-in could not start:", error instanceof Error ? error.message : error);
    return NextResponse.redirect(new URL("/admin/no-access?reason=failed", request.url));
  }
}
