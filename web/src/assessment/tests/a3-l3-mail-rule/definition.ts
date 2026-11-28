import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import { WRONG_ACTIONS } from "./score";
import MobileComponent from "./MobileComponent";
import { VARIANTS } from "./variants";

export const definition: TestDefinition = {
  id: "A3-L3-mail-rule",
  area: 3,
  level: 3,
  competences: [{ id: "3.4", refs: ["CS3.4.17", "CS3.4.11", "LO3.4.34"] }, { id: "1.3" }],
  ksa: ["skill"],
  aiLabel: "implicit",
  title: "Build an e-mail rule to automate a routine",
  instruction: (v) => VARIANTS[v].instruction,
  completion: "auto",
  wrongActions: WRONG_ACTIONS,
  variantCount: 3,
  component: Component,
  mobile: {
    component: MobileComponent,
  },
};
