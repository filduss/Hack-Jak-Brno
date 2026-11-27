import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import { VARIANTS } from "./variants";

export const definition: TestDefinition = {
  id: "A1-L2-search-guideline",
  area: 1,
  level: 2,
  competences: [
    { id: "1.1", refs: ["CS1.1.06", "CS1.1.08", "LO1.1.11", "LO1.1.12"] },
    { id: "1.2", refs: ["CS1.2.06"] },
  ],
  ksa: ["skill"],
  aiLabel: "implicit",
  title: "Find the valid version of a guideline",
  instruction: (v) => VARIANTS[v].instruction,
  help: (v) => `Napište do hledání ‚${VARIANTS[v].keyword}‘, pak nahoře klikněte na Stav: Platný a Typ: Standard. Otevřete, co zůstane.`,
  timeLimitMs: 30_000,
  completion: "auto",
  variantCount: 3,
  component: Component,
};
