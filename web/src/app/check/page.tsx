import { Suspense } from "react";
import { ForgetResultDetails } from "@/app/results/task-breakdown";
import type { Metadata } from "next";
import { Screen } from "@/components/ui";
import { requireStep } from "@/lib/session";
import { Level0Task } from "./level0-task";

// Step 2: Level 0 gate, at the start of every run (first attempt and each retake).
// No top bar: nothing to distract from the one task.

export const metadata: Metadata = { title: "Vyzkoušení · Myška" };

async function Gate() {
  await requireStep("check");
  return <Level0Task />;
}

export default function CheckPage() {
  return (
    <Screen center>
      <ForgetResultDetails />
      <Suspense>
        <Gate />
      </Suspense>
    </Screen>
  );
}
