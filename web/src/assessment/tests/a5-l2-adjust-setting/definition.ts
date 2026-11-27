import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import { VARIANTS } from "./variants";

export const definition: TestDefinition = {
  id: "A5-L2-adjust-setting",
  area: 5,
  level: 2,
  competences: [{ id: "5.2", refs: ["CS5.2.06", "LO5.2.09"] }, { id: "5.1", refs: ["CS5.1.07"] }, { id: "4.3" }],
  ksa: ["skill"],
  aiLabel: "implicit",
  title: "Adjust the screen to a colleague's need",
  instruction: () => "Kolegyně vám nechala vzkaz. Upravte počítač podle její potřeby a klikněte Hotovo.",
  help: (v) => VARIANTS[v].help,
  timeLimitMs: 30_000,
  completion: "button",
  variantCount: 3,
  component: Component,
};
