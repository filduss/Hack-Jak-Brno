import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import { WRONG_ACTIONS } from "./score";
import MobileComponent from "./MobileComponent";

export const definition: TestDefinition = {
  id: "A5-L2-adjust-setting",
  area: 5,
  level: 2,
  competences: [{ id: "5.2", refs: ["CS5.2.06", "LO5.2.09"] }, { id: "5.1", refs: ["CS5.1.07"] }, { id: "4.3" }],
  ksa: ["skill"],
  aiLabel: "implicit",
  title: "Adjust the screen to a colleague's need",
  instruction: () => "Upravte počítač podle vzkazu kolegyně.",
  hint: () => "Pak klikněte Hotovo.",
  completion: "button",
  wrongActions: WRONG_ACTIONS,
  variantCount: 3,
  component: Component,
  mobile: {
    component: MobileComponent,
    instruction: () => "Upravte nastavení podle vzkazu kolegyně.",
    hint: () => "Pak klepněte na Hotovo.",
  },
};
