import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import MobileComponent from "./MobileComponent";

export const definition: TestDefinition = {
  id: "A4-L3-secure-send",
  area: 4,
  level: 3,
  competences: [{ id: "4.2", refs: ["CS4.2.09", "CS4.2.15", "LO4.2.11", "LO4.2.20"] }, { id: "2.2", refs: ["CS2.2.07", "CS2.2.08"] }],
  ksa: ["skill"],
  aiLabel: "implicit",
  title: "Check an e-mail with patient data before sending",
  instruction: () => "Než e-mail s výsledky odešlete, zkontrolujte ho a opravte, co je potřeba.",
  help: () => "Zkontrolujte, komu e-mail jde (má to být pracovní adresa), kdo je v kopii, jaká je příloha (jen tento pacient) a zda zpráva mimo nemocnici jde šifrovaně. Ukazujeme vám, co upravit.",
  helpAfterMs: 25_000,
  completion: "auto",
  retry: "keep",
  retryText: () => "E-mail ještě není připravený k odeslání. Zkontrolujte adresáty, přílohu a zabezpečení.",
  variantCount: 3,
  component: Component,
  mobile: {
    component: MobileComponent,
  },
};
