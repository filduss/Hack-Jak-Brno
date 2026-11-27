import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Heading, Lead } from "@/components/ui";
import { isAdmin } from "@/lib/admin";
import { listRounds } from "@/lib/round-results";
import { RoundForm } from "../../../forms";
import { AdminFrame, AdminLogin } from "../../../parts";

export const metadata: Metadata = { title: "Upravit průzkum · Správa · Digital Ready" };

async function Edit({ params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return <AdminLogin />;
  const { id } = await params;
  const rounds = await listRounds();
  const round = rounds.find((r) => r.id === id);
  if (!round) notFound();
  const ended = round.status === "ended";

  return (
    <AdminFrame rounds={rounds} active={round.id}>
      <Heading>Upravit průzkum</Heading>
      <Lead>
        {ended
          ? "Průzkum skončil a jeho výsledky platí. Změnit jde jen název."
          : round.status === "running"
            ? "Průzkum právě běží. Když změníte kód, starý přestane fungovat."
            : "Průzkum ještě nezačal, změnit jde cokoli."}
      </Lead>
      <RoundForm
        id={round.id}
        initial={{ name: round.name, startDate: round.startDate, endDate: round.endDate, code: round.code }}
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
