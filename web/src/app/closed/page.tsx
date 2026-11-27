import { Suspense } from "react";
import type { Metadata } from "next";
import { Button, Heading, Lead, Screen } from "@/components/ui";
import { requireStep } from "@/lib/session";
import { logout } from "../actions";

// The round ended while this person was still in it (before finishing). Nothing more is recorded.

export const metadata: Metadata = { title: "Průzkum skončil · Digital Ready" };

async function Guard() {
  await requireStep("closed");
  return null;
}

export default function ClosedPage() {
  return (
    <Screen center>
      <Suspense>
        <Guard />
      </Suspense>
      <Heading>Průzkum už skončil</Heading>
      <Lead>Děkujeme za váš čas. Kód teď nefunguje, až do dalšího průzkumu.</Lead>
      <form action={logout} className="mt-10">
        <Button type="submit">Zpět na začátek</Button>
      </form>
    </Screen>
  );
}
