import { Heading, Lead, Screen } from "@/components/ui";
import { ForgetResultDetails } from "@/app/results/task-breakdown";
import { CodeForm } from "./code-form";

// Step 1: the survey round code (the same for everybody) and the consent to take part.
// The key privacy facts and the link to /privacy sit under the consent checkbox (CodeForm).

export default function Home() {
  return (
    <Screen center>
      <ForgetResultDetails />
      <p className="mb-8 flex items-center gap-4 text-3xl font-semibold text-ink">
        {/* eslint-disable-next-line @next/next/no-img-element -- tiny static SVG, no optimisation needed */}
        <img src="/myska.svg" alt="" width={72} height={72} />
        Myška
      </p>
      <Heading>Dobrý den</Heading>
      <Lead>Napište kód, který jste dostali.</Lead>
      <CodeForm />
    </Screen>
  );
}
