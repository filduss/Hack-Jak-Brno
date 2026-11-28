import { Suspense } from "react";
import type { Metadata } from "next";
import { Heading, Lead } from "@/components/ui";
import { isAdmin } from "@/lib/admin";
import { listRounds } from "@/lib/round-results";
import { More } from "../fold";
import { AdminFrame, AdminLogin } from "../parts";
import { TestList } from "./test-list";

// Team-only test lab: every test of the assessment, playable again and again with the hidden
// points visible. Runs the real TestFrame in the browser; nothing is sent to the server or stored,
// so these tries never count in any round (docs/notes/2026-11-28-1836-honza-admin-test-lab.md).

export const metadata: Metadata = { title: "Zkušební testy · Správa · Myška" };

async function Tests() {
  if (!(await isAdmin())) return <AdminLogin />;
  const rounds = await listRounds();

  return (
    <AdminFrame rounds={rounds} active="tests">
      <Heading>Zkušební testy</Heading>
      <Lead>Všechny úkoly k vyzkoušení. Nic se neukládá a nikam nezapočítává.</Lead>
      <More label="Co tu uvidíte navíc">
        <p>
          Nad úkolem běží skryté údaje, které zaměstnanec nevidí: zbývající body, aktivní čas, do kdy je úkol ještě
          splněný, jestli byla otevřená nápověda a kolik bylo dalších pokusů. Každý úkol jde spustit znovu, v jiné
          variantě, pro jinou skupinu pozic a na počítači i telefonu.
        </p>
      </More>
      <TestList />
    </AdminFrame>
  );
}

export default function TestsPage() {
  return (
    <Suspense>
      <Tests />
    </Suspense>
  );
}
