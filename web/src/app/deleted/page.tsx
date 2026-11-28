import type { Metadata } from "next";
import { ForgetResultDetails } from "@/app/results/task-breakdown";
import { ButtonLink, Heading, Lead, Screen } from "@/components/ui";

// Shown after deleteMyData. No session any more: the cookie is gone and the data with it.

export const metadata: Metadata = { title: "Smazáno · Myška" };

export default function DeletedPage() {
  return (
    <Screen center>
      <ForgetResultDetails />
      <Heading>Vaše odpovědi jsme smazali</Heading>
      <Lead>Děkujeme za váš čas. Pokud budete chtít, můžete se kdykoli zúčastnit znovu.</Lead>
      <ButtonLink href="/" className="mt-10">
        Zpět na začátek
      </ButtonLink>
    </Screen>
  );
}
