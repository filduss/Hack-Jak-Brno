import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import MobileComponent from "./MobileComponent";
import { KIND_PLURAL } from "./score";
import { VARIANTS } from "./variants";

// Folder and id keep the old "search-guideline" name so stored answers and the catalogue still match.
// Decision note: docs/notes/2026-11-28-1949-filip-a1-l2-simple-filter.md
const target = (v: number) => KIND_PLURAL[VARIANTS[v].target];

export const definition: TestDefinition = {
  id: "A1-L2-search-guideline",
  area: 1,
  level: 2,
  competences: [{ id: "1.1", refs: ["CS1.1.06", "CS1.1.08", "LO1.1.11", "LO1.1.12"] }],
  ksa: ["skill"],
  aiLabel: "none",
  title: "Filter a file list by type",
  instruction: (v) => `Vyfiltrujte v seznamu jen ${target(v).toLowerCase()}.`,
  help: (v) => `Nahoře u Typ klikněte na ${target(v)}. Ukazujeme vám, kam kliknout.`,
  helpAfterMs: 20_000,
  completion: "auto",
  retry: "none",
  variantCount: VARIANTS.length,
  component: Component,
  mobile: {
    component: MobileComponent,
    help: (v) => `Nahoře u Typ klepněte na ${target(v)}. Ukazujeme vám, kam klepnout.`,
  },
};
