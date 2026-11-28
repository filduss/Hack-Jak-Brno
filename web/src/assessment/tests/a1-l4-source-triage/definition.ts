import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import { WRONG_ACTIONS } from "./score";
import MobileComponent from "./MobileComponent";

export const definition: TestDefinition = {
  id: "A1-L4-source-triage",
  area: 1,
  level: 4,
  competences: [{ id: "1.2", refs: ["CS1.2.19", "CS1.2.17", "LO1.2.29"] }, { id: "1.1", refs: ["CS1.1.13"] }],
  ksa: ["skill"],
  aiLabel: "explicit",
  title: "Rank four sources by reliability: authority, Wikipedia, AI answer, social media",
  instruction: () => "Seřaďte zdroje od nejspolehlivějšího po nejméně spolehlivý.",
  hint: () => "Všímejte si, kdo za zdrojem stojí a zda uvádí, odkud informace má. Pak klikněte Hotovo.",
  completion: "button",
  wrongActions: WRONG_ACTIONS,
  variantCount: 3,
  component: Component,
  mobile: {
    component: MobileComponent,
    hint: () => "Posouvejte zdroje tlačítky Výš a Níž. Pak dejte Hotovo.",
  },
};
