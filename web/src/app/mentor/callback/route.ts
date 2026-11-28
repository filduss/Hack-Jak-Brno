// GET /mentor/callback: Microsoft Entra ID sends the browser back here after the mentor sign-in. Checks the response,
// the User (or Admin) app role and, again, that this session may sign up ("share" band, questionnaire still open).
// Then stores the name, work e-mail and workplace as an unlinked MentorVolunteer row (viaMicrosoft = true) and signs
// the person out of Microsoft again (shared hospital computers). Nothing else from the token is kept or logged.
import { NextResponse, type NextRequest } from "next/server";
import { MENTOR_FLOW_COOKIE, MENTOR_FLOW_COOKIE_OPTIONS, finishMentorLogin, signOutUrl } from "@/lib/entra";
import { mentorSignupAttempt, saveMicrosoftMentor } from "@/lib/followup";
import { mentorFromAccount } from "@/lib/followup-input";
import { feedbackUrl, type MentorResult } from "@/lib/mentor-signin";
import { getParticipant } from "@/lib/session";

export async function GET(request: NextRequest) {
  const flow = request.cookies.get(MENTOR_FLOW_COOKIE)?.value;
  // The registered redirect URI plus Entra's query, so the token request repeats the exact same redirect_uri.
  const callbackUrl = new URL(`/mentor/callback${request.nextUrl.search}`, request.nextUrl.origin);

  let result: MentorResult = "nedokonceno";
  let idToken: string | undefined;
  if (flow) {
    try {
      const participant = await getParticipant();
      const attempt = await mentorSignupAttempt(participant);
      const login = await finishMentorLogin(callbackUrl, flow);
      idToken = login.idToken;
      if (login.status === "no-role") {
        result = "bez-pristupu";
      } else {
        const mentor = mentorFromAccount(login.name, login.email);
        if (participant && attempt && mentor) {
          await saveMicrosoftMentor({ roundId: participant.roundId, workplaceId: attempt.workplaceId, ...mentor });
          result = "ulozeno";
        }
      }
    } catch (error) {
      // Log only the reason; never tokens or claims.
      console.error("Mentor sign-in failed:", error instanceof Error ? error.message : error);
    }
  }

  // Sign out of Microsoft when a session was opened, then land on /mentor/done, which forwards to the questionnaire.
  const logout = idToken
    ? await signOutUrl(idToken, new URL("/mentor/done", request.nextUrl.origin).href)
    : null;
  if (logout) logout.searchParams.set("state", result);
  const response = NextResponse.redirect(logout ?? new URL(feedbackUrl(result), request.url));
  response.cookies.set(MENTOR_FLOW_COOKIE, "", { ...MENTOR_FLOW_COOKIE_OPTIONS, maxAge: 0 });
  return response;
}
