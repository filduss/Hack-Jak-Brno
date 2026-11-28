import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import MobileComponent from "./MobileComponent";

// Advanced 4.2: assisting a colleague to protect patient data (CS4.2.18) by spotting what must not go out.
// Read-only review; replaced A4-L3-secure-send (docs/notes/2026-11-28-2006-honza-remake-five-tests.md).
export const definition: TestDefinition = {
  id: "A4-L3-review-mail",
  area: 4,
  level: 3,
  competences: [{ id: "4.2", refs: ["CS4.2.09", "CS4.2.18", "LO4.2.11", "LO4.2.23"] }, { id: "2.2", refs: ["CS2.2.08"] }],
  ksa: ["skill"],
  aiLabel: "implicit",
  title: "Review a colleague's e-mail with patient data before it is sent",
  instruction: () => "Kolegyně chce poslat výsledky pacienta. Označte v e-mailu vše, co je potřeba před odesláním opravit.",
  hint: () => "Klikněte na každou část, která tak odejít nesmí. Pak klikněte Hotovo.",
  help: () =>
    "Zkontrolujte, komu e-mail jde (pracovní adresy), kdo je v kopii, co je v předmětu a textu (jen tento pacient), přílohy a zda zpráva mimo FN jde šifrovaně. Zvýraznili jsme části, na které se podívat.",
  helpAfterMs: 25_000,
  completion: "button",
  retry: "keep",
  retryText: () => "Ještě to úplně nesedí. Projděte adresáty, předmět, text, přílohy a zabezpečení.",
  variantCount: 3,
  component: Component,
  mobile: {
    component: MobileComponent,
    instruction: () => "Označte v e-mailu kolegyně vše, co je před odesláním potřeba opravit.",
    hint: () => "Klepněte na každou část, která tak odejít nesmí. Pak dejte Hotovo.",
  },
};
