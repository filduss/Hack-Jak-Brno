import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Heading, Lead } from "@/components/ui";
import { isAdmin } from "@/lib/admin";
import { listRounds } from "@/lib/round-results";
import { listCatalogWorkplaces, workplacesForRoundSelection } from "@/lib/workplaces-server";
import { RoundForm } from "../../../forms";
import { AdminFrame, AdminLogin } from "../../../parts";

export const metadata: Metadata = { title: "Upravit průzkum · Správa · Myška" };

async function Edit({ params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return <AdminLogin />;
  const { id } = await params;
  const [rounds, catalog] = await Promise.all([listRounds(), listCatalogWorkplaces()]);
  const round = rounds.find((r) => r.id === id);
  if (!round) notFound();
  const roundWorkplaces = await workplacesForRoundSelection(round.id);
  const ended = round.status === "ended";
  const locked = round.status !== "planned";

  return (
    <AdminFrame rounds={rounds} active={round.id}>
      <Heading>Upravit průzkum</Heading>
      <Lead>
        {ended
          ? "Průzkum skončil a jeho výsledky platí. Změnit jde jen název."
          : round.status === "running"
            ? "Průzkum právě běží. Když změníte kód, starý přestane fungovat. Pracoviště už měnit nejde."
            : "Průzkum ještě nezačal, změnit jde cokoli."}
      </Lead>
      <RoundForm
        id={round.id}
        initial={{ name: round.name, startDate: round.startDate, endDate: round.endDate, code: round.code }}
        catalog={catalog}
        initialWorkplaceIds={roundWorkplaces.map((w) => w.id)}
        workplacesLocked={locked}
        workplacesLockedReason={
          ended
            ? "Průzkum skončil, takže pracoviště už měnit nejde."
            : "Průzkum už běží, takže pracoviště nelze měnit."
        }
        onlyName={ended}
        cancelHref={`/admin/rounds/${round.id}`}
      />
    </AdminFrame>
  );
}

export default function EditRoundPage({ params }: PageProps<"/admin/rounds/[id]/edit">) {
  return (
    <Suspense>
      <Edit params={params} />
    </Suspense>
  );
}
