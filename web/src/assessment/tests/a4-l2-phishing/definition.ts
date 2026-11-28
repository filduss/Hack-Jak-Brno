import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import MobileComponent from "./MobileComponent";
import { VARIANTS } from "./variants";

export const definition: TestDefinition = {
  id: "A4-L2-phishing",
  area: 4,
  level: 2,
  competences: [{ id: "4.2", refs: ["CS4.2.14", "LO4.2.15"] }, { id: "4.1", refs: ["CS4.1.06"] }, { id: "1.2" }],
  ksa: ["skill"],
  aiLabel: "implicit",
  title: "Phishing or legitimate e-mail? Act accordingly",
  instruction: () => "Přišel vám tento e-mail. Co s ním uděláte?",
  help: (v) =>
    VARIANTS[v].type === "phishing"
      ? "Najeďte myší na odesílatele a na odkaz: ukáže se skutečná adresa. Když nevede do nemocnice (fnbrno.cz), e-mail nahlaste tlačítkem ‚Nahlásit phishing‘."
      : "Najeďte myší na odesílatele a na odkaz: ukáže se skutečná adresa. Když vše vede do nemocnice (fnbrno.cz), můžete odkaz bezpečně otevřít.",
  helpAfterMs: 20_000,
  completion: "auto",
  retry: "reset",
  retryText: () => "Zvažte to ještě jednou. Podívejte se pozorně na odesílatele a odkaz.",
  variantCount: 4,
  component: Component,
  mobile: {
    component: MobileComponent,
    help: (v) =>
      VARIANTS[v].type === "phishing"
        ? "Klepněte na odesílatele a na odkaz: ukáže se skutečná adresa. Když nevede do nemocnice (fnbrno.cz), klepněte na Další a zvolte ‚Nahlásit podvodný e-mail‘."
        : "Klepněte na odesílatele a na odkaz: ukáže se skutečná adresa. Když vše vede do nemocnice (fnbrno.cz), můžete odkaz bezpečně otevřít.",
  },
};
