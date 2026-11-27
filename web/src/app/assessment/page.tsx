import { Suspense } from "react";
import type { Metadata } from "next";
import { Screen } from "@/components/ui";
import { TopBar } from "@/components/top-bar";
import { buildPlan } from "@/assessment/plan";
import { ASSESSMENT_MAX_MINUTES } from "@/lib/config";
import { prisma } from "@/lib/prisma";
import { requireStep } from "@/lib/session";
import { AssessmentRunner } from "./runner";

// Step 4: the assessment. The platform only; real tasks plug into src/assessment.

export const metadata: Metadata = { title: "Posouzení · Digital Ready" };

async function Runner() {
  const participant = await requireStep("assessment");
  const attempt = participant.openAttempt!;
  const answered = await prisma.answer.findMany({ where: { attemptId: attempt.id }, select: { taskId: true } });
  return (
    <AssessmentRunner
      plan={buildPlan()}
      answeredIds={answered.map((a) => a.taskId)}
      startedAt={attempt.startedAt.getTime()}
      maxMinutes={ASSESSMENT_MAX_MINUTES}
    />
  );
}

export default function AssessmentPage() {
  return (
    <>
      <TopBar />
      <Screen>
        <Suspense>
          <Runner />
        </Suspense>
      </Screen>
    </>
  );
}
