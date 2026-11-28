import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import MobileComponent from "./MobileComponent";
import { WRONG_ACTIONS } from "./score";
import { getVariant } from "./variants";

// Highly advanced 5.1: troubleshoot a problem with several possible causes and no guidance on screen
// (CS5.1.10, LO5.1.13). The old L1 print queue grown up: the stuck job is now one of three causes
// (stuck job, paused printer, job sent to another ward's offline printer), and nothing points at the
// queue. docs/notes/2026-11-28-2136-honza-area5-remake.md.
export const definition: TestDefinition = {
  id: "A5-L4-printer-trouble",
  area: 5,
  level: 4,
  competences: [{ id: "5.1", refs: ["CS5.1.10", "LO5.1.13"] }],
  ksa: ["skill"],
  aiLabel: "none",
  title: "Find out why a document did not print, and fix it",
  instruction: (v, role) => `Dokument „${getVariant(v, role).docTitle}“ se nevytiskl. Zjistěte proč a opravte to.`,
  hint: (v, role) => `Má se vytisknout na tiskárně ${getVariant(v, role).printer}.`,
  completion: "auto",
  wrongActions: WRONG_ACTIONS,
  variantCount: 3,
  component: Component,
  mobile: {
    component: MobileComponent,
  },
};
