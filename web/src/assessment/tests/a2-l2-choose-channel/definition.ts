import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import MobileComponent from "./MobileComponent";

export const definition: TestDefinition = {
  id: "A2-L2-choose-channel",
  area: 2,
  level: 2,
  competences: [{ id: "2.1", refs: ["CS2.1.08", "LO2.1.15", "LO2.1.19"] }, { id: "2.5" }],
  ksa: ["skill"],
  aiLabel: "none",
  title: "Pick the right communication channel",
  instruction: () => "Rozhodněte, jak každou zprávu sdělíte.",
  hint: () => "Situaci přetáhněte k telefonu, chatu nebo e-mailu. Nebo na ni klikněte a pak na místo.",
  help: () => "Co je naléhavé, řešte telefonem. Informaci pro celý tým dejte do týmového chatu. Formální žádost s přílohou pošlete e-mailem. Ukazujeme vám, kam která patří.",
  helpAfterMs: 20_000,
  completion: "auto",
  retry: "keep",
  retryText: () => "U některé zprávy by se hodil jiný způsob. Co je naléhavé a co formální?",
  variantCount: 3,
  component: Component,
  mobile: {
    component: MobileComponent,
    hint: () => "U každé zprávy vyberte telefon, chat, nebo e-mail.",
    help: () => "Co je naléhavé, řešte telefonem. Informaci pro celý tým dejte do týmového chatu. Formální žádost s přílohou pošlete e-mailem.",
  },
};
