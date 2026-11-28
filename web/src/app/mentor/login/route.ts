// GET /mentor/login?souhlas=ano: start the Microsoft sign-in for the IT mentor sign-up (questionnaire after the test,
// "share" band only). The server checks again that this session may sign up and that the separate mentor consent box
// was ticked; only then the flow cookie is set, so reaching /mentor/callback implies the consent.
// Decision: docs/notes/2026-11-28-1646-filip-mentor-microsoft-sign-in.md
import { NextResponse, type NextRequest } from "next/server";
import { MENTOR_FLOW_COOKIE, MENTOR_FLOW_COOKIE_OPTIONS, MENTOR_SCOPE, entraEnabled, startLogin } from "@/lib/entra";
import { mentorSignupAttempt } from "@/lib/followup";
import { feedbackUrl } from "@/lib/mentor-signin";
import { getParticipant } from "@/lib/session";

export async function GET(request: NextRequest) {
  const back = (path: string) => NextResponse.redirect(new URL(path, request.url));
  if (!entraEnabled()) return back("/feedback");
  if (!(await mentorSignupAttempt(await getParticipant()))) return back("/");
  if (request.nextUrl.searchParams.get("souhlas") !== "ano") return back("/feedback");
  try {
    const { url, flow } = await startLogin(new URL("/mentor/callback", request.nextUrl.origin).href, MENTOR_SCOPE);
    const response = NextResponse.redirect(url);
    response.cookies.set(MENTOR_FLOW_COOKIE, flow, MENTOR_FLOW_COOKIE_OPTIONS);
    return response;
  } catch (error) {
    console.error("Mentor sign-in could not start:", error instanceof Error ? error.message : error);
    return back(feedbackUrl("nedokonceno"));
  }
}
