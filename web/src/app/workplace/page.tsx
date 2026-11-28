import { Suspense } from "react";
import type { Metadata } from "next";
import { Screen } from "@/components/ui";
import { TopBar } from "@/components/top-bar";
import { requireStep } from "@/lib/session";
import { phraseFor } from "@/lib/workplace-phrases";
import { workplaceScreenMode } from "@/lib/workplaces";
import { workplacesForRoundSelection } from "@/lib/workplaces-server";
import { RunGate } from "../run-gate";
import { WorkplaceForm } from "./workplace-form";

// Step 3: workplace. Stored on the attempt, used only for aggregated admin views.
// The heading lives in the form: "Pracuji …" for default workplaces, "Moje pracoviště: …" when custom ones are included.

export const metadata: Metadata = { title: "Pracoviště · Myška" };

async function Form() {
  const participant = await requireStep("workplace");
  const raw = await workplacesForRoundSelection(participant.roundId);
  const mode = workplaceScreenMode(raw);
  const workplaces = raw.map((w) => ({
    id: w.id,
    label: mode === "sentence" ? phraseFor(w) : w.name,
  }));
  // Nothing is preselected, not even on a retake: every run asks workplace and role again.
  // Opened any other way than straight from Level 0, the run starts again there (RunGate).
  return (
    <RunGate step="workplace">
      <WorkplaceForm workplaces={workplaces} mode={mode} />
    </RunGate>
  );
}

export default function WorkplacePage() {
  return (
    <>
      <TopBar />
      <Screen wide center tight>
        <Suspense>
          <Form />
        </Suspense>
      </Screen>
    </>
  );
}
