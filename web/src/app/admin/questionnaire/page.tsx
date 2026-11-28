import { Suspense } from "react";
import type { Metadata } from "next";
import { AREA_LEVEL_LABEL_CS } from "@/assessment/areas";
import { FOLLOWUP_SHARE_MIN_ADVANCED, FOLLOWUP_SUPPORT_MIN_SHARE } from "@/assessment/config";
import { Heading, Lead } from "@/components/ui";
import { isAdmin } from "@/lib/admin";
import { listRounds } from "@/lib/round-results";
import { More } from "../fold";
import { AdminFrame, AdminLogin } from "../parts";
import { QuestionnaireSimulator, type BandInfo } from "./simulator";

// Preview of the questionnaire after the test, for the team and for management: which questions
// each group gets and what is stored. Runs the real form with no server calls and reads no answers.

export const metadata: Metadata = { title: "Dotazník po testu · Správa · Myška" };

const L = AREA_LEVEL_LABEL_CS;

// Mirrors the rule in src/assessment/followup.ts; the thresholds come from the same config.
const BANDS: BandInfo[] = [
  {
    band: "support",
    name: "Nabídka podpory",
    rule: `Aspoň ${Math.round(FOLLOWUP_SUPPORT_MIN_SHARE * 100)} % měřených oblastí na úrovni ${L.below_basic} nebo ${L.basic}.`,
    questions: ["Jak se díváte na nový systém", "Nabídka kontaktu na SPIS", "Hodnocení hvězdičkami", "Vzkaz"],
  },
  {
    band: "middle",
    name: "Jen hodnocení",
    rule: "Všichni ostatní, včetně lidí, u kterých se nic nezměřilo.",
    questions: ["Hodnocení hvězdičkami", "Vzkaz"],
  },
  {
    band: "share",
    name: "Nabídka mentoringu",
    rule: `Všechny oblasti aspoň ${L.intermediate} a aspoň ${FOLLOWUP_SHARE_MIN_ADVANCED} z nich ${L.advanced} nebo výš.`,
    questions: ["Chtěli byste pomáhat kolegům", "Přihlášení mezi IT mentory", "Hodnocení hvězdičkami", "Vzkaz"],
  },
];

async function Questionnaire() {
  if (!(await isAdmin())) return <AdminLogin />;
  const rounds = await listRounds();

  return (
    <AdminFrame rounds={rounds} active="questionnaire">
      <Heading>Dotazník po testu</Heading>
      <Lead>Pár nepovinných otázek hned po úkolech, než se zaměstnanec dozví výsledek.</Lead>
      <More label="Jak se otázky vybírají">
        <p>
          Které dostane, určuje jednoduché pravidlo podle jeho úrovní. Skupinu nikdo nevidí a o ničem nerozhoduje, jen
          vybírá otázky.
        </p>
      </More>
      <QuestionnaireSimulator bands={BANDS} />
    </AdminFrame>
  );
}

export default function QuestionnairePage() {
  return (
    <Suspense>
      <Questionnaire />
    </Suspense>
  );
}
