import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import MobileComponent from "./MobileComponent";
import { WRONG_ACTIONS } from "./score";

// Advanced 3.4: a formula is a small program that recalculates itself. Replaced A3-L3-mail-rule
// (too complicated and too niche, docs/notes/2026-11-28-2140-jakub-a3-l3-sum-formula.md).
export const definition: TestDefinition = {
  id: "A3-L3-sum-formula",
  area: 3,
  level: 3,
  competences: [{ id: "3.4" }, { id: "1.3" }],
  ksa: ["skill"],
  aiLabel: "none",
  title: "Pick the formula that sums a column",
  instruction: () => "Do buňky Celkem má přijít součet všech kusů ve sloupci B. Který vzorec použijete?",
  hint: () => "Vzorec se má přepočítat sám, když se některé číslo změní.",
  completion: "auto",
  wrongActions: WRONG_ACTIONS,
  variantCount: 1,
  component: Component,
  mobile: {
    component: MobileComponent,
  },
};
