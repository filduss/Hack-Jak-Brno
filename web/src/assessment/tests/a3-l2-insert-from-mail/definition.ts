import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import { WRONG_ACTIONS } from "./score";
import MobileComponent from "./MobileComponent";

// Intermediate 3.2: integrate content from an e-mail into an existing document by copy and paste
// (right-click menu or Ctrl+C / Ctrl+V; no on-screen copy buttons, that would give the method away).
// Everyday, non-clinical notices. Decision notes: docs/notes/2026-11-28-2006-honza-remake-five-tests.md,
// docs/notes/2026-11-28-2020-honza-general-content-copy-paste.md.
export const definition: TestDefinition = {
  id: "A3-L2-insert-from-mail",
  area: 3,
  level: 2,
  competences: [{ id: "3.2", refs: ["CS3.2.04", "CS3.2.06", "LO3.2.07", "LO3.2.12"] }, { id: "1.3" }],
  ksa: ["skill"],
  aiLabel: "none",
  title: "Copy the right parts of an e-mail into a document",
  instruction: () => "Zkopírujte z e-mailu chybějící údaje a vložte je na prázdná místa v dokumentu.",
  completion: "auto",
  wrongActions: WRONG_ACTIONS,
  variantCount: 3,
  component: Component,
  mobile: {
    component: MobileComponent,
  },
};
