"use client";
// The real assessment: the adaptive task engine (src/assessment/shell/AssessmentRunner) with the
// 20 tests of plans/tests. Level 0 already ran on /check. When the run ends, only test id,
// outcome and duration go to the server (submitAssessment); then we open /results.
// The position group (role) is asked on the intro screen and stored on the attempt (chooseRole).
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { chooseRole, submitAssessment } from "@/app/actions";
import { endRun } from "@/app/run-gate";
import { AssessmentRunner } from "@/assessment/shell/AssessmentRunner";
import type { AssessmentSummary } from "@/assessment/test-types";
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
