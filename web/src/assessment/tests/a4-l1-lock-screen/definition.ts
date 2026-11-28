import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import { WRONG_ACTIONS } from "./score";
import MobileComponent from "./MobileComponent";
import { VARIANTS } from "./variants";

export const definition: TestDefinition = {
  id: "A4-L1-lock-screen",
  area: 4,
  level: 1,
  competences: [
    { id: "4.1", refs: ["CS4.1.04", "LO4.1.06"] },
    { id: "4.2", refs: ["CS4.2.01"] },
  ],
  ksa: ["skill"],
  aiLabel: "none",
  title: "Leave the workstation safely (lock the screen)",
  instruction: (v) => VARIANTS[v].instruction,
  completion: "auto",
  wrongActions: WRONG_ACTIONS,
  variantCount: 1,
  component: Component,
  mobile: {
    component: MobileComponent,
    instruction: (v) => VARIANTS[v].instruction.replace("s počítačem", "se zařízením"),
  },
};
