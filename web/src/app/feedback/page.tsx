import { Suspense } from "react";
import type { Metadata } from "next";
import { Screen } from "@/components/ui";
import { TopBar } from "@/components/top-bar";
import { entraEnabled } from "@/lib/entra";
import { bandOfAttempt } from "@/lib/followup";
import { parseMentorResult } from "@/lib/mentor-signin";
import { prisma } from "@/lib/prisma";
import { requireStep } from "@/lib/session";
import { FollowupForm } from "./followup-form";

// Step 5: a few optional questions right after the test, before the result.
// Which ones depends on a plain rule on the area levels (src/assessment/followup.ts); the band
// is never shown. Answers are stored without any link to the person (see submitFollowup).

export const metadata: Metadata = { title: "Pár otázek · Myška" };

type SearchParams = Promise<{ mentor?: string }>;

async function Form({ searchParams }: { searchParams: SearchParams }) {
  const participant = await requireStep("feedback");
  // Outcome of the Microsoft mentor sign-in, when coming back from /mentor/callback.
  const mentorResult = parseMentorResult((await searchParams).mentor);
  const attempt = participant.finishedAttempts[0];
  const [band, workplace] = await Promise.all([
    bandOfAttempt(attempt.id),
    prisma.workplace.findUnique({ where: { id: attempt.workplaceId }, select: { name: true } }),
  ]);
  return (
    <FollowupForm
      band={band}
      workplaceName={workplace?.name ?? ""}
      microsoftSignIn={band === "share" && entraEnabled()}
      mentorResult={band === "share" ? mentorResult : null}
    />
  );
}

export default function FeedbackPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <>
      <TopBar />
      <Screen>
        <Suspense>
          <Form searchParams={searchParams} />
        </Suspense>
      </Screen>
    </>
  );
}
