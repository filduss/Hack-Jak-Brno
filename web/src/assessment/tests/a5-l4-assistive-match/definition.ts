import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import MobileComponent from "./MobileComponent";
import { VARIANTS } from "./variants";

export const definition: TestDefinition = {
  id: "A5-L4-assistive-match",
  area: 5,
  level: 4,
  competences: [{ id: "5.2", refs: ["CS5.2.12", "LO5.2.16"] }, { id: "5.4", refs: ["CS5.4.09"] }, { id: "1.2" }],
  ksa: ["skill"],
  aiLabel: "explicit",
  title: "Match assistive tools to colleagues' needs",
  instruction: () => "Pomozte třem kolegům. Každému přiřaďte jeden nebo dva nástroje, které mu nejvíc pomohou, a klikněte Hotovo.",
  help: (v) => VARIANTS[v].help,
  helpAfterMs: 25_000,
  completion: "button",
  retry: "keep",
  retryText: () => "U některého kolegy by pomohlo něco jiného. Přečtěte si znovu, co potřebuje.",
  variantCount: 3,
  component: Component,
  mobile: {
    component: MobileComponent,
    instruction: () => "Pomozte třem kolegům. Každému přiřaďte jeden nebo dva nástroje, které mu nejvíc pomohou, a dejte Hotovo.",
  },
};
