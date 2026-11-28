import { Suspense } from "react";
import type { Metadata } from "next";
import { requireStep } from "@/lib/session";
import { RunGate } from "../run-gate";
import { PlatformRunner } from "./runner";

// Step 4: the assessment: position group, then Stage 1 and Stage 2 (src/assessment/stages), each
// owning the full, white, non-scrolling page through StageLayout (which brings its own logo and
// "Odejít"; the other screens of the runner show the TopBar). Answers are saved together when it
// ends. A reload (or the back button) starts the whole run again from Level 0, workplace and
// position included (RunGate).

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
    <div className="flex flex-1 flex-col bg-surface">
      <Suspense>
        <Runner />
      </Suspense>
    </div>
  );
}
