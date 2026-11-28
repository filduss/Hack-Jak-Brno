// Shown when Microsoft sign-in to /admin did not let the person in. Says how to fix it, never blames.
import type { Metadata } from "next";
import { Heading, Lead, Screen } from "@/components/ui";
import { EntraLoginButton } from "../parts";

export const metadata: Metadata = { title: "Správa · Myška" };

export default async function NoAccess({ searchParams }: { searchParams: Promise<{ reason?: string }> }) {
  const { reason } = await searchParams;
  return (
    <Screen center>
      {reason === "role" ? (
        <>
          <Heading>Do správy zatím nemáte přístup</Heading>
          <Lead>
            Přihlášení proběhlo, ale váš účet nemá oprávnění pro správu průzkumu. Přístup přiděluje IT oddělení nemocnice,
            požádejte je prosím o roli „Admin“ pro aplikaci Myška.
          </Lead>
        </>
      ) : (
        <>
          <Heading>Přihlášení se nedokončilo</Heading>
          <Lead>Zkuste se prosím přihlásit znovu. Když to nepůjde ani potom, obraťte se na IT oddělení nemocnice.</Lead>
          <EntraLoginButton />
        </>
      )}
    </Screen>
  );
}
