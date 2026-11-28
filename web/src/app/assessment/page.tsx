import { Suspense } from "react";
import type { Metadata } from "next";
import { TopBar } from "@/components/top-bar";
import { requireStep } from "@/lib/session";
import { PlatformRunner } from "./runner";

// Step 4: the assessment, Stage by Stage (src/assessment/stages). Each Stage owns the full,
// white, non-scrolling page through StageLayout. A reload starts the run again.

export const metadata: Metadata = { title: "Posouzení · Myška" };

async function Runner() {
  await requireStep("assessment");
  return <PlatformRunner />;
}

export default function AssessmentPage() {
  return (
    <div className="flex flex-1 flex-col bg-surface">
      <TopBar />
      <Screen wide tight>
        <Suspense>
          <Runner />
        </Suspense>
      </Screen>
    </>
  );
}
