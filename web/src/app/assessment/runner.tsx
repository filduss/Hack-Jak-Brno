"use client";
// The real assessment: the adaptive task engine (src/assessment/shell/AssessmentRunner) with the
// 20 tests of plans/tests. Level 0 already ran on /check. When the run ends, only test id,
// outcome and duration go to the server (submitAssessment); then we open /results. The full task
// reports stay only in this tab's memory for the detailed result view (results/detail-store.ts).
// The position group (role) is asked on the intro screen and stored on the attempt (chooseRole).
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { chooseRole, submitAssessment } from "@/app/actions";
import { endRun } from "@/app/run-gate";
import { rememberResultDetails } from "@/app/results/detail-store";
import { DEFAULT_PASS_TIME_MS, TIME_LIMIT_MS } from "@/assessment/config";
import type { DetailRecord } from "@/assessment/result-detail";
import { AssessmentRunner } from "@/assessment/shell/AssessmentRunner";
import { ALL_TESTS } from "@/assessment/tests/registry";
import type { AssessmentSummary, TestResult } from "@/assessment/test-types";
import { Button, FormError, Heading } from "@/components/ui";

export function PlatformRunner() {
  const [error, setError] = useState<string>();
  const [saving, startSaving] = useTransition();
  const last = useRef<AssessmentSummary | null>(null);
  const router = useRouter();

  const save = (summary: AssessmentSummary) => {
    last.current = summary;
    setError(undefined);
    startSaving(async () => {
      try {
        const r = await submitAssessment(
          summary.results.map((t) => ({ testId: t.testId, outcome: t.outcome, durationMs: t.durationMs })),
        );
        if ("error" in r) setError(r.error);
        else {
          endRun();
          rememberResultDetails(summary.results.map(toDetailRecord));
          router.replace(r.next);
        }
      } catch {
        setError("Odpovědi se nepodařilo uložit. Zkontrolujte připojení a zkuste to znovu.");
      }
    });
  };

  if (error && !saving) {
    return (
      <div className="mx-auto max-w-xl">
        <Heading>Ještě chvilku</Heading>
        <FormError>{error}</FormError>
        <Button className="mt-8" onClick={() => last.current && save(last.current)}>
          Uložit znovu
        </Button>
      </div>
    );
  }

  return (
    <AssessmentRunner
      skipGate
      showResults={false}
      onRoleChosen={async (role) => (await chooseRole(role)).error}
      onDone={save}
    />
  );
}

/** What the detailed result view needs from one task report (see src/assessment/result-detail.ts). */
function toDetailRecord(t: TestResult): DetailRecord {
  const def = ALL_TESTS.find((x) => x.id === t.testId);
  return {
    testId: t.testId,
    variant: t.variant,
    role: t.role,
    rawScore: t.rawScore,
    score: t.score,
    criticalError: t.criticalError,
    outcome: t.outcome,
    durationMs: t.durationMs,
    timedOut: t.timedOut,
    helpUsed: t.helpUsed,
    passTimeMs: def?.passTimeMs ?? DEFAULT_PASS_TIME_MS,
    timeLimitMs: def?.timeLimitMs ?? TIME_LIMIT_MS,
    details: t.details,
  };
}
