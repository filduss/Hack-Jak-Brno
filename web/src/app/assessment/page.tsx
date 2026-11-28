import { Suspense } from "react";
import type { Metadata } from "next";
import { Screen } from "@/components/ui";
import { TopBar } from "@/components/top-bar";
import { requireStep } from "@/lib/session";
import { PlatformRunner } from "./runner";

// Step 4: the assessment. The adaptive task engine; tests live in src/assessment/tests.
// A reload starts the run again (answers are saved together when it ends).

export const metadata: Metadata = { title: "Posouzení · Digital Ready" };

async function Runner() {
  await requireStep("assessment");
  return <PlatformRunner />;
}

export default function AssessmentPage() {
  return (
    <>
      <TopBar />
      <Screen wide>
        <Suspense>
          <Runner />
        </Suspense>
      </Screen>
    </>
  );
}
