import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import { WRONG_ACTIONS } from "./score";
import MobileComponent from "./MobileComponent";
import { VARIANTS } from "./variants";

// Decision notes: docs/notes/2026-11-28-2008-filip-a4-l2-spot-the-clue.md,
// docs/notes/2026-11-28-2012-filip-a4-l2-legit-variants.md
export const definition: TestDefinition = {
  id: "A4-L2-phishing",
  area: 4,
  level: 2,
  competences: [{ id: "4.2", refs: ["CS4.2.14", "LO4.2.15"] }, { id: "4.1", refs: ["CS4.1.06"] }, { id: "1.2" }],
  ksa: ["skill"],
  aiLabel: "implicit",
  title: "Scam or legitimate e-mail? Point at the clue",
  instruction: () => "Je tento e-mail podvodný? Klikněte na to, co ho prozrazuje.",
  hint: () => "Stačí jedna věc. Když je e-mail v pořádku, klikněte na E-mail je v pořádku.",
  completion: "auto",
  wrongActions: WRONG_ACTIONS,
  variantCount: VARIANTS.length,
  component: Component,
  mobile: {
    component: MobileComponent,
    instruction: () => "Je tento e-mail podvodný? Klepněte na to, co ho prozrazuje.",
    hint: () => "Stačí jedna věc. Když je e-mail v pořádku, klepněte na E-mail je v pořádku.",
  },
};
