import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import { WRONG_ACTIONS } from "./score";
import MobileComponent from "./MobileComponent";

export const definition: TestDefinition = {
  id: "A2-L3-meeting-settings",
  area: 2,
  level: 3,
  competences: [{ id: "2.4", refs: ["CS2.4.08", "LO2.4.13", "LO2.4.16"] }, { id: "4.2", refs: ["CS4.2.09"] }, { id: "2.6" }],
  ksa: ["skill"],
  aiLabel: "explicit",
  title: "Secure an online case meeting (AI note-taker, link, recording)",
  instruction: () => "Nastavte schůzku o pacientovi tak, aby byla bezpečná, a uložte ji.",
  completion: "auto",
  wrongActions: WRONG_ACTIONS,
  variantCount: 3,
  component: Component,
  mobile: {
    component: MobileComponent,
  },
};
