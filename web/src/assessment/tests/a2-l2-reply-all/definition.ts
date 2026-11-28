import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import { WRONG_ACTIONS } from "./score";
import MobileComponent from "./MobileComponent";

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
  completion: "auto",
  wrongActions: WRONG_ACTIONS,
  variantCount: 1,
  component: Component,
  mobile: {
    component: MobileComponent,
  },
};
