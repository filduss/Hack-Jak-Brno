import type { TestDefinition } from "../../test-types";
import Component from "./Component";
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
  help: () =>
    "Klikněte na odstavec v e-mailu. Pravým tlačítkem myši zvolte Kopírovat (nebo Ctrl+C). Pak klikněte na prázdné místo v dokumentu a pravým tlačítkem zvolte Vložit (nebo Ctrl+V). Ukazujeme vám, kam patří první odstavec.",
  helpAfterMs: 25_000,
  completion: "auto",
  retry: "keep",
  retryText: () => "Některý text patří na jiné místo. Podívejte se na nadpisy v dokumentu.",
  variantCount: 3,
  component: Component,
  mobile: {
    component: MobileComponent,
    help: () =>
      "Klepněte na odstavec v e-mailu a v bublině zvolte Kopírovat. Na kartě Dokument klepněte na prázdné místo a zvolte Vložit. Ukazujeme vám, kam co patří.",
  },
};
