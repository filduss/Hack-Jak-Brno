// GET /mentor/done?state=…: where Microsoft returns after signing the person out (post_logout_redirect_uri, must be
// registered in Entra). Forwards to the questionnaire with the outcome of the mentor sign-in.
import { NextResponse, type NextRequest } from "next/server";
import { feedbackUrl, parseMentorResult } from "@/lib/mentor-signin";

export function GET(request: NextRequest) {
  const result = parseMentorResult(request.nextUrl.searchParams.get("state")) ?? "nedokonceno";
  return NextResponse.redirect(new URL(feedbackUrl(result), request.url));
}
