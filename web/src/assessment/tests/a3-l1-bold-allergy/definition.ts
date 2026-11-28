import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import MobileComponent from "./MobileComponent";
import { VARIANTS } from "./variants";

export const definition: TestDefinition = {
  id: "A3-L1-bold-allergy",
  area: 3,
  level: 1,
  competences: [
    { id: "3.2", refs: ["CS3.2.04", "LO3.2.07"] },
    { id: "3.1", refs: ["CS3.1.06"] },
  ],
  ksa: ["skill"],
  aiLabel: "none",
  title: "Make one word bold in a document and save",
  instruction: (v) => VARIANTS[v].instruction,
  help: (v) => `${VARIANTS[v].help} Ukazujeme vám, kam kliknout.`,
  helpAfterMs: 20_000,
  completion: "auto",
  retry: "keep",
  retryText: () => "Zkontrolujte, co je tučně, a uložte znovu.",
  variantCount: 3,
  component: Component,
  mobile: {
    component: MobileComponent,
    help: (v) => VARIANTS[v].helpMobile,
  },
};
