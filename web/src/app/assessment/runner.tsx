"use client";
// The real assessment, after Level 0 (/check) and the workplace:
//   1. position group ("Pracuji …"), stored on the attempt (chooseRole)
//   2. Stage 1 warm-up (src/assessment/stages/stage1): basic input practice, not scored or stored
//   3. Rounds (src/assessment/stages/rounds, plans/round-tests/): round 1 plays level 1 of every
//      area; each later round plays the next level only in areas passed in the round before
// When rounds end, only test id, outcome, duration and layout go to the server (submitAssessment);
// then we open /feedback and /results. The full task reports stay only in this tab's memory for
// the detailed result view (results/detail-store.ts).
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { chooseRole, submitAssessment } from "@/app/actions";
import { rememberResultDetails } from "@/app/results/detail-store";
import { endRun } from "@/app/run-gate";
import type { DetailRecord } from "@/assessment/result-detail";
import { useRunLayout } from "@/assessment/shell/layout-mode";
import { RoleQuestion } from "@/assessment/shell/RoleQuestion";
import { RoundRunner } from "@/assessment/stages/rounds/RoundRunner";
import { Stage1 } from "@/assessment/stages/stage1/Stage1";
import type { Role, TestResult } from "@/assessment/test-types";
import { TopBar } from "@/components/top-bar";
import { Button, FormError, Heading, Screen } from "@/components/ui";

/** role: the chosen position group; seed: random per attempt (picks the test variants). */
type Attempt = { role: Role; seed: number };
type Phase = { kind: "role" } | ({ kind: "stage1" | "rounds" } & Attempt) | { kind: "saving" };

export function PlatformRunner() {
  const layout = useRunLayout();
  const [phase, setPhase] = useState<Phase>({ kind: "role" });
  const [error, setError] = useState<string>();
  const [saving, startSaving] = useTransition();
  const last = useRef<TestResult[] | null>(null);
  const router = useRouter();

  if (layout === null) return null;

  const save = (results: TestResult[]) => {
    last.current = results;
    setPhase({ kind: "saving" });
    setError(undefined);
    startSaving(async () => {
      try {
        const r = await submitAssessment(
          results.map((t) => ({ testId: t.testId, outcome: t.outcome, durationMs: t.durationMs })),
          layout,
        );
        if ("error" in r) setError(r.error);
        else {
          endRun();
          rememberResultDetails(results.map(toDetailRecord));
          router.replace(r.next);
        }
      } catch {
        setError("Odpovědi se nepodařilo uložit. Zkontrolujte připojení a zkuste to znovu.");
      }
    });
  };

  if (phase.kind === "role") {
    return (
      <>
        <TopBar />
        <Screen wide tight>
          <RoleQuestion
            save={async (r) => (await chooseRole(r)).error}
            onStart={(role) => setPhase({ kind: "stage1", role, seed: crypto.getRandomValues(new Uint32Array(1))[0] })}
          />
        </Screen>
      </>
    );
  }

  if (phase.kind === "stage1") {
    const el = <Stage1 layout={layout} onFinish={() => setPhase({ ...phase, kind: "rounds" })} />;
    return layout === "mobile" ? <div className="flex h-dvh flex-col">{el}</div> : el;
  }

  if (phase.kind === "rounds") {
    const el = <RoundRunner role={phase.role} seed={phase.seed} layout={layout} onDone={save} />;
    return layout === "mobile" ? <div className="flex h-dvh flex-col">{el}</div> : el;
  }

  if (error && !saving) {
    return (
      <>
        <TopBar />
        <Screen wide tight>
          <div className="mx-auto max-w-xl">
            <Heading>Ještě chvilku</Heading>
            <FormError>{error}</FormError>
            <Button className="mt-8" onClick={() => last.current && save(last.current)}>
              Uložit znovu
            </Button>
          </div>
        </Screen>
      </>
    );
  }

  return (
    <>
      <TopBar />
      <Screen wide tight>
        <p role="status" className="py-24 text-center text-xl text-ink-muted">
          Ukládám vaše odpovědi…
        </p>
      </Screen>
    </>
  );
}

/** What the detailed result view needs from one task report (see src/assessment/result-detail.ts). */
function toDetailRecord(t: TestResult): DetailRecord {
  return {
    testId: t.testId,
    variant: t.variant,
    role: t.role,
    rawScore: t.rawScore,
    criticalError: t.criticalError,
    outcome: t.outcome,
    durationMs: t.durationMs,
    skipped: t.skipped,
    endReason: t.endReason,
    wrongAction: t.wrongAction,
    layout: t.layout,
    details: t.details,
  };
}
