import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import MobileComponent from "./MobileComponent";
import { WRONG_ACTIONS } from "./score";
import { VARIANTS } from "./variants";

export const definition: TestDefinition = {
  id: "A2-L3-share-document",
  area: 2,
  level: 3,
  competences: [{ id: "2.2" }, { id: "4.2" }],
  ksa: ["skill"],
  aiLabel: "none",
  title: "Share a document with one colleague only",
  instruction: (variant) =>
    `Nasdílejte tento dokument jen ${VARIANTS[variant].colleagueDative}. Nikdo jiný ho nemá otevřít.`,
  hint: () => "Jestli bude dokument jen číst, nebo i upravovat, je na vás.",
  completion: "auto",
  wrongActions: WRONG_ACTIONS,
  variantCount: VARIANTS.length,
  component: Component,
  mobile: {
    component: MobileComponent,
  },
};
