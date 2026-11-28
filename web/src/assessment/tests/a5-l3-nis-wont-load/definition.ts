import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import { WRONG_ACTIONS } from "./score";
import MobileComponent from "./MobileComponent";

export const definition: TestDefinition = {
  id: "A5-L3-nis-wont-load",
  area: 5,
  level: 3,
  competences: [{ id: "5.1", refs: ["CS5.1.10", "LO5.1.13"] }],
  ksa: ["skill"],
  aiLabel: "none",
  title: "Diagnose why the NIS won't load",
  instruction: () => "NIS se vám nenačte. Zjistěte proč a opravte to.",
  completion: "auto",
  wrongActions: WRONG_ACTIONS,
  variantCount: 3,
  component: Component,
  mobile: {
    component: MobileComponent,
  },
};
