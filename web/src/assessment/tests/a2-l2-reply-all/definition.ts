import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import MobileComponent from "./MobileComponent";

const RULE = "Odpovědět pošle odpověď jen odesílateli, Odpovědět všem ji pošle i všem ostatním v poli Komu.";

export const definition: TestDefinition = {
  id: "A2-L2-reply-all",
  area: 2,
  level: 2,
  competences: [{ id: "2.1" }, { id: "2.5" }],
  ksa: ["skill"],
  aiLabel: "none",
  title: "Reply only to the sender",
  instruction: () => "Přišel vám nový e-mail o školení. Potvrďte v odpovědi účast tak, aby ji dostal jen odesílatel.",
  hint: () => "Nepřečtený e-mail poznáte podle modré tečky.",
  help: () => `Otevřete e-mail o školení v seznamu vlevo a klikněte na Odpovědět. ${RULE} Ukazujeme vám, kam kliknout.`,
  helpAfterMs: 20_000,
  completion: "auto",
  retry: "reset",
  retryText: () => "Zkuste to znovu. Odpovídáte na e-mail o školení a jen odesílateli?",
  variantCount: 1,
  component: Component,
  mobile: {
    component: MobileComponent,
    help: () => `Klepněte na Zpět, otevřete e-mail o školení a klepněte na Odpovědět. ${RULE} Ukazujeme vám, kam klepnout.`,
  },
};
