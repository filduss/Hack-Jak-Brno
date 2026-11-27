import { Suspense } from "react";
import type { Metadata } from "next";
import { Heading, Lead } from "@/components/ui";
import { isAdmin } from "@/lib/admin";
import { generateCode } from "@/lib/codes";
import { ROUND_DEFAULT_DAYS } from "@/lib/config";
import { prisma } from "@/lib/prisma";
import { listRounds } from "@/lib/round-results";
import { addDays, today } from "@/lib/rounds";
import { RoundForm } from "../../forms";
import { AdminFrame, AdminLogin } from "../../parts";

export const metadata: Metadata = { title: "Nový průzkum · Správa · Digital Ready" };

/** A random code that no round uses yet. */
async function freshCode() {
  for (;;) {
    const code = generateCode();
    if (!(await prisma.round.findUnique({ where: { code }, select: { id: true } }))) return code;
  }
}

async function NewRound() {
  if (!(await isAdmin())) return <AdminLogin />;
  const rounds = await listRounds(); // first: it waits for the request, so the random code is per request
  const code = await freshCode();
  const start = today();

  return (
    <AdminFrame rounds={rounds} active="new">
      <Heading>Nový průzkum</Heading>
      <Lead>Všichni zaměstnanci se přihlásí jedním společným kódem. Výsledky uvidíte po skončení průzkumu.</Lead>
      <RoundForm
        initial={{ name: "", startDate: start, endDate: addDays(start, ROUND_DEFAULT_DAYS - 1), code }}
        cancelHref="/admin"
      />
    </AdminFrame>
  );
}

export default function NewRoundPage() {
  return (
    <Suspense>
      <NewRound />
    </Suspense>
  );
}
