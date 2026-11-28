import { Suspense } from "react";
import type { Metadata } from "next";
import { Screen } from "@/components/ui";
import { TopBar } from "@/components/top-bar";
import { requireStep } from "@/lib/session";
import { RunGate } from "../run-gate";
import { PlatformRunner } from "./runner";

// Step 4: the assessment. The adaptive task engine; tests live in src/assessment/tests.
// Answers are saved together when it ends. A reload (or the back button) starts the whole run
// again from Level 0, workplace and position included (RunGate).

export const metadata: Metadata = { title: "Posouzení · Myška" };

async function Runner() {
  await requireStep("assessment");
  return (
    <RunGate step="assessment">
      <PlatformRunner />
    </RunGate>
  );
}

export default function AssessmentPage() {
  return (
    <>
      <TopBar />
      <Screen wide tight>
        <Suspense>
          <Runner />
        </Suspense>
      </Screen>
    </>
  );
}
