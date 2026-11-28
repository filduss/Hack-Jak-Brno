import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import MobileComponent from "./MobileComponent";
import { VARIANTS } from "./variants";

export const definition: TestDefinition = {
  id: "A1-L2-search-guideline",
  area: 1,
  level: 2,
  competences: [
    { id: "1.1", refs: ["CS1.1.06", "CS1.1.08", "LO1.1.11", "LO1.1.12"] },
    { id: "1.2", refs: ["CS1.2.06"] },
  ],
  ksa: ["skill"],
  aiLabel: "implicit",
  title: "Find the valid version of a guideline",
  instruction: (v) => VARIANTS[v].instruction,
  help: (v) => `Napište do pole Hledat ‚${VARIANTS[v].keyword}‘. Pak nahoře vyberte Stav: Platný a Typ: Standard a otevřete dokument, který zůstane. Ukazujeme vám, kam kliknout.`,
  helpAfterMs: 20_000,
  completion: "auto",
  retry: "keep",
  retryText: () => "Tohle ještě není platná verze standardu. Pomohou vám filtry Stav a Typ.",
  variantCount: 3,
  component: Component,
  mobile: {
    component: MobileComponent,
    help: (v) => `Napište ‚${VARIANTS[v].keyword}‘ do hledání, nastavte Stav: Platný a Typ: Standard a otevřete dokument, který zůstane.`,
  },
};
