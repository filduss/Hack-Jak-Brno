import { Suspense } from "react";
import type { Metadata } from "next";
import { Screen } from "@/components/ui";
import { requireStep } from "@/lib/session";
import { Level0Task } from "./level0-task";

// Step 2: Level 0 gate, at the start of every run (first attempt and each retake).
// No top bar: nothing to distract from the one task.

export const metadata: Metadata = { title: "Vyzkoušení · Digital Ready" };

async function Gate() {
  await requireStep("check");
  return <Level0Task />;
}

export default function CheckPage() {
  return (
    <Screen center>
      <Suspense>
        <Gate />
      </Suspense>
    </Screen>
  );
}
