import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Button, ButtonLink, Heading, Lead, Screen } from "@/components/ui";
import { TopBar } from "@/components/top-bar";
import { currentStep, getParticipant, STEP_PATH } from "@/lib/session";
import { deleteMyData } from "../actions";

// Withdrawing consent and deleting your own answers (GDPR Art. 7(3), 17). We never know who
// anyone is, so this works only while the browser session lasts (Art. 11); /privacy says so.

export const metadata: Metadata = { title: "Smazat odpovědi · Myška" };

async function Confirm() {
  const p = await getParticipant();
  if (!p) redirect("/");
  return (
    <>
      <Heading>Smazat vaše odpovědi?</Heading>
      <Lead>
        Smažeme všechny vaše průchody posouzením a výsledky v tomto průzkumu. Vrátit to nejde. Nebude to mít žádné
        následky.
      </Lead>
      <p className="mt-4 text-base text-ink-muted">
        Odpovědi z dotazníku na konci ukládáme bez vazby na vás, proto je nedokážeme najít ani smazat. Přihlášku IT
        mentora zrušíte u projektového týmu.
      </p>
      <form action={deleteMyData} className="mt-10">
        <Button type="submit">Ano, smazat</Button>
      </form>
      <ButtonLink href={STEP_PATH[currentStep(p)]} variant="quiet" className="mt-3">
        Zpět
      </ButtonLink>
    </>
  );
}

export default function DeletePage() {
  return (
    <>
      <TopBar />
      <Screen center>
        <Suspense>
          <Confirm />
        </Suspense>
      </Screen>
    </>
  );
}
