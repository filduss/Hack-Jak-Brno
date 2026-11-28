import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import MobileComponent from "./MobileComponent";
import { VARIANTS } from "./variants";

export const definition: TestDefinition = {
  id: "A1-L1-move-file",
  area: 1,
  level: 1,
  competences: [{ id: "1.3", refs: ["CS1.3.03", "LO1.3.05"] }],
  ksa: ["skill"],
  aiLabel: "none",
  title: "Move a downloaded file into the right folder",
  instruction: (v) => VARIANTS[v].instruction,
  help: (v) => VARIANTS[v].help,
  helpAfterMs: 20_000,
  completion: "auto",
  retry: "reset",
  retryText: () => "Tahle složka to není. Porovnejte ještě jednou název souboru a složek.",
  variantCount: 3,
  component: Component,
  mobile: {
    component: MobileComponent,
    help: (v) => VARIANTS[v].helpMobile,
  },
};
