import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import MobileComponent from "./MobileComponent";
import { getVariant } from "./variants";

// Basic 5.1: a common technical problem (a stuck job blocks the print queue) solved by following what the
// queue shows. The ready printer is preselected: the problem is printing, not choosing a printer.
// Replaced A5-L1-printer-offline (docs/notes/2026-11-28-2006-honza-remake-five-tests.md).
export const definition: TestDefinition = {
  id: "A5-L1-print-queue",
  area: 5,
  level: 1,
  competences: [{ id: "5.1", refs: ["CS5.1.02", "CS5.1.03", "LO5.1.04", "LO5.1.05", "LO5.1.06"] }],
  ksa: ["skill"],
  aiLabel: "none",
  title: "Print a document when the print queue is stuck",
  instruction: (v, role) => `Vytiskněte ${getVariant(v, role).docAccusative}.`,
  help: () =>
    "Klikněte na Tisk a pak Tisknout. Když se nic nevytiskne, otevřete frontu tisku, vyberte úlohu s chybou a zrušte ji. Ukazujeme vám, kam kliknout.",
  helpAfterMs: 20_000,
  completion: "auto",
  retry: "keep",
  retryText: () => "Dokument se zatím nevytiskl. Podívejte se do fronty tisku.",
  variantCount: 3,
  component: Component,
  mobile: {
    component: MobileComponent,
    help: () =>
      "Klepněte na Tisk a pak Tisknout. Když se nic nevytiskne, otevřete frontu tisku, klepněte na úlohu s chybou a zrušte ji.",
  },
};
