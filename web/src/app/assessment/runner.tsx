"use client";
// The real assessment, after Level 0 (/check) and the workplace:
//   1. position group ("Pracuji …"), stored on the attempt (chooseRole)
//   2. Stage 1 warm-up (src/assessment/stages/stage1): basic mouse and keyboard, not scored or stored
//   3. Stage 2 (src/assessment/stages/stage2): 10 mock-PC simulator tasks, fixed order
// When Stage 2 ends, only test id, outcome and duration go to the server (submitAssessment);
// then we open /results. The adaptive runner stays on /assessment/dev/run as a reference.
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { chooseRole, submitAssessment } from "@/app/actions";
import { RoleQuestion } from "@/assessment/shell/RoleQuestion";
import { Stage1 } from "@/assessment/stages/stage1/Stage1";
import { Stage2 } from "@/assessment/stages/stage2/Stage2";
import type { Role, TestResult } from "@/assessment/test-types";
import { TopBar } from "@/components/top-bar";
import { Button, FormError, Heading, Screen } from "@/components/ui";

/** role: the chosen position group; seed: random per attempt (picks the test variants). */
type Attempt = { role: Role; seed: number };
type Phase = { kind: "role" } | ({ kind: "stage1" | "stage2" } & Attempt) | { kind: "saving" };

export function PlatformRunner() {
  const [phase, setPhase] = useState<Phase>({ kind: "role" });
  const [error, setError] = useState<string>();
  const [saving, startSaving] = useTransition();
  const last = useRef<TestResult[] | null>(null);
  const router = useRouter();

  const save = (results: TestResult[]) => {
    last.current = results;
    setPhase({ kind: "saving" });
    setError(undefined);
    startSaving(async () => {
      try {
        const r = await submitAssessment(results.map((t) => ({ testId: t.testId, outcome: t.outcome, durationMs: t.durationMs })));
        if ("error" in r) setError(r.error);
        else router.replace(r.next);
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

  if (phase.kind === "stage1") return <Stage1 onFinish={() => setPhase({ ...phase, kind: "stage2" })} />;
  if (phase.kind === "stage2") return <Stage2 role={phase.role} seed={phase.seed} onDone={save} />;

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
