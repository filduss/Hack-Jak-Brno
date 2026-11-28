import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import MobileComponent from "./MobileComponent";

export const definition: TestDefinition = {
  id: "A4-L4-mfa-vishing",
  area: 4,
  level: 4,
  competences: [{ id: "4.1", refs: ["CS4.1.10", "CS4.1.12", "LO4.1.13", "LO4.1.14"] }, { id: "4.2", refs: ["CS4.2.14"] }, { id: "2.6" }],
  ksa: ["skill"],
  aiLabel: "explicit",
  title: "Respond to an MFA push during a fake IT call (vishing)",
  instruction: () => "Zvoní vám telefon a zároveň přišla tato žádost. Zaškrtněte všechno, co uděláte, a klikněte Hotovo.",
  help: () => "Přihlášení jste sami nezačali, takže ho odmítněte. Pak to nahlaste IT bezpečnosti a změňte si heslo. Kód ani schválení nikomu nedávejte, ani ‚IT‘ – hlas může být napodobený pomocí AI.",
  helpAfterMs: 25_000,
  completion: "button",
  retry: "keep",
  retryText: () => "Ještě něco chybí nebo přebývá. Co uděláte, když jste přihlášení sami nezačali?",
  variantCount: 3,
  component: Component,
  mobile: {
    component: MobileComponent,
    instruction: () => "Zvoní vám telefon a zároveň přišla tato žádost. Zaškrtněte všechno, co uděláte, a dejte Hotovo.",
  },
};
