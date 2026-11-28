import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import { WRONG_ACTIONS } from "./score";
import MobileComponent from "./MobileComponent";

export const definition: TestDefinition = {
  id: "A4-L4-mfa-vishing",
  area: 4,
  level: 4,
  competences: [{ id: "4.1", refs: ["CS4.1.10", "CS4.1.12", "LO4.1.13", "LO4.1.14"] }, { id: "4.2", refs: ["CS4.2.14"] }, { id: "2.6" }],
  ksa: ["skill"],
  aiLabel: "explicit",
  title: "Respond to an MFA push during a fake IT call (vishing)",
  instruction: () => "Zvoní vám telefon a zároveň přišla tato žádost. Zaškrtněte všechno, co uděláte, a klikněte Hotovo.",
  completion: "button",
  wrongActions: WRONG_ACTIONS,
  variantCount: 3,
  component: Component,
  mobile: {
    component: MobileComponent,
    instruction: () => "Zvoní vám telefon a zároveň přišla tato žádost. Zaškrtněte všechno, co uděláte, a dejte Hotovo.",
  },
};
