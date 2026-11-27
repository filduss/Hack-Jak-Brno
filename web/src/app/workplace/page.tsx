import { Suspense } from "react";
import type { Metadata } from "next";
import { Heading, Lead, Screen } from "@/components/ui";
import { TopBar } from "@/components/top-bar";
import { prisma } from "@/lib/prisma";
import { requireStep } from "@/lib/session";
import { WorkplaceForm } from "./workplace-form";

// Step 3: workplace. Stored on the attempt, used only for aggregated admin views.

export const metadata: Metadata = { title: "Pracoviště · Digital Ready" };

async function Form() {
  const participant = await requireStep("workplace");
  const workplaces = (await prisma.workplace.findMany({ select: { id: true, name: true } })).sort((a, b) =>
    a.name.localeCompare(b.name, "cs"),
  );
  const lastWorkplaceId = participant.attempts[0]?.workplaceId;
  return <WorkplaceForm workplaces={workplaces} initialId={lastWorkplaceId} />;
}

export default function WorkplacePage() {
  return (
    <>
      <TopBar />
      <Screen>
        <Heading>Kde pracujete?</Heading>
        <Lead>Vyberte své pracoviště ze seznamu, nebo začněte psát.</Lead>
        <Suspense>
          <Form />
        </Suspense>
      </Screen>
    </>
  );
}
