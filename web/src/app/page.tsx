import Link from "next/link";
import { Heading, Lead, Screen } from "@/components/ui";
import { CodeForm } from "./code-form";

// Step 1: the survey round code (the same for everybody). Nothing else on the screen.

export default function Home() {
  return (
    <Screen center>
      <Heading>Dobrý den</Heading>
      <Lead>Napište kód, který jste dostali.</Lead>
      <CodeForm />
      <p className="mt-10 text-center text-base text-ink-muted">
        Nikdo neuvidí vaše výsledky pod vaším jménem.
        <br />
        <Link href="/privacy" className="font-medium text-accent underline-offset-4 hover:underline">
          Jak chráníme vaše údaje
        </Link>
      </p>
    </Screen>
  );
}
