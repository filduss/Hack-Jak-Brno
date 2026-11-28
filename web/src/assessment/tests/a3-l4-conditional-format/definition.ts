import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import MobileComponent from "./MobileComponent";
import { getVariant } from "./variants";
import { fmt, OP_CS } from "./score";

// Highly advanced 3.2: a data-visualisation technique (conditional formatting, CS3.2.13) that also
// automates a routine check (CS3.4.17). Replaced A3-L4-fix-chart: the team wanted "a little more
// advanced Excel" (docs/notes/2026-11-28-2006-honza-remake-five-tests.md).
export const definition: TestDefinition = {
  id: "A3-L4-conditional-format",
  area: 3,
  level: 4,
  competences: [{ id: "3.2", refs: ["CS3.2.13", "LO3.2.23"] }, { id: "1.3", refs: ["CS1.3.20"] }, { id: "3.4", refs: ["CS3.4.17"] }],
  ksa: ["skill"],
  aiLabel: "none",
  title: "Make out-of-range values highlight themselves (conditional formatting)",
  instruction: (v, role) => `Nastavte, aby se ${getVariant(v, role).phrase} v tabulce samy zvýraznily.`,
  hint: () => "Zvýraznění se má zapnout samo podle hodnoty, i když se čísla později změní.",
  help: (v, role) => {
    const x = getVariant(v, role);
    return `Klikněte na záhlaví sloupce C (${x.headers.C}), pak Podmíněné formátování → ${OP_CS[x.op].replace("…", "")}, napište ${fmt(x.threshold)} a dejte OK.`;
  },
  helpAfterMs: 25_000,
  completion: "auto",
  retry: "keep",
  retryText: () => "Zvýraznění ještě nesedí. Má se zapnout samo podle hodnoty v celém sloupci.",
  variantCount: 3,
  component: Component,
  mobile: {
    component: MobileComponent,
    help: (v, role) => {
      const x = getVariant(v, role);
      return `Klepněte na záhlaví sloupce ${x.headers.C}, pak Formát → Podmíněné formátování → ${OP_CS[x.op].replace("…", "")}, napište ${fmt(x.threshold)} a dejte Použít.`;
    },
  },
};
