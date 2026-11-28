import { Suspense } from "react";
import type { Metadata } from "next";
import { Screen } from "@/components/ui";
import { TopBar } from "@/components/top-bar";
import { prisma } from "@/lib/prisma";
import { requireStep } from "@/lib/session";
import { phraseFor, sortWorkplaces } from "@/lib/workplace-phrases";
import { RunGate } from "../run-gate";
import { WorkplaceForm } from "./workplace-form";

// Step 3: workplace. Stored on the attempt, used only for aggregated admin views.
// The heading lives in the form: it is the sentence "Pracuji …" that the chosen option completes.

export const metadata: Metadata = { title: "Pracoviště · Myška" };

async function Form() {
  await requireStep("workplace");
  const workplaces = sortWorkplaces(
    await prisma.workplace.findMany({ select: { id: true, code: true, name: true } }),
  ).map((w) => ({ id: w.id, phrase: phraseFor(w) }));
  // Nothing is preselected, not even on a retake: every run asks workplace and role again.
  // Opened any other way than straight from Level 0, the run starts again there (RunGate).
  return (
    <RunGate step="workplace">
      <WorkplaceForm workplaces={workplaces} />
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
