import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import MobileComponent from "./MobileComponent";
import { isClinical } from "./variants";

// Intermediate 3.2: integrate new content (from an e-mail) into an existing document, choosing what fits
// its structure. Replaced the SBAR form (nobody knew SBAR): docs/notes/2026-11-28-2006-honza-remake-five-tests.md.
export const definition: TestDefinition = {
  id: "A3-L2-insert-from-mail",
  area: 3,
  level: 2,
  competences: [{ id: "3.2", refs: ["CS3.2.06", "LO3.2.09", "LO3.2.12"] }, { id: "1.3" }],
  ksa: ["skill"],
  aiLabel: "none",
  title: "Insert the right parts of an e-mail into a document",
  instruction: (_v, role) =>
    isClinical(role) ? "Doplňte do zprávy z e-mailu kolegy závěr a doporučení." : "Doplňte do dokumentu z e-mailu dvě chybějící části.",
  hint: () => "Odstavec v e-mailu označte a zkopírujte. Pak klikněte do prázdné části dokumentu a vložte ho.",
  help: () =>
    "Klikněte na odstavec v e-mailu, pak Kopírovat (Ctrl+C). Klikněte do prázdné části dokumentu a dejte Vložit (Ctrl+V). Ukazujeme vám, kam patří první odstavec.",
  helpAfterMs: 25_000,
  completion: "auto",
  retry: "keep",
  retryText: () => "Některý odstavec patří jinam. Podívejte se na nadpisy částí dokumentu.",
  variantCount: 3,
  component: Component,
  mobile: {
    component: MobileComponent,
    hint: () => "V e-mailu klepněte na odstavec a zkopírujte ho. V dokumentu klepněte na prázdnou část a vložte ho.",
    help: () =>
      "Na kartě E-mail klepněte na odstavec a pak Kopírovat. Na kartě Dokument klepněte na prázdnou část a zvolte Vložit. Ukazujeme vám, kam co patří.",
  },
};
