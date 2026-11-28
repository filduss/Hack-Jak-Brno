import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import { WRONG_ACTIONS } from "./score";
import MobileComponent from "./MobileComponent";

export const definition: TestDefinition = {
  id: "A2-L4-share-permissions",
  area: 2,
  level: 4,
  competences: [{ id: "2.2", refs: ["CS2.2.14", "LO2.2.18"] }, { id: "2.4", refs: ["CS2.4.12"] }, { id: "4.2" }],
  ksa: ["skill"],
  aiLabel: "none",
  title: "Set folder sharing permissions from a brief",
  instruction: () => "Nastavte sdílení složky přesně podle zprávy vedoucí projektu.",
  completion: "auto",
  wrongActions: WRONG_ACTIONS,
  variantCount: 3,
  component: Component,
  mobile: {
    component: MobileComponent,
  },
};
