import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import MobileComponent from "./MobileComponent";

export const definition: TestDefinition = {
  id: "A1-L4-source-triage",
  area: 1,
  level: 4,
  competences: [{ id: "1.2", refs: ["CS1.2.19", "CS1.2.17", "LO1.2.29"] }, { id: "1.1", refs: ["CS1.1.13"] }],
  ksa: ["skill"],
  aiLabel: "explicit",
  title: "Rank sources by reliability before a decision",
  instruction: () => "Připravujete podklady pro rozhodnutí vedení. Seřaďte zdroje od nejspolehlivějšího po nejméně spolehlivý.",
  help: () => "Nahoru patří oficiální doporučení a odborné studie, doprostřed materiály výrobce, dolů odpověď AI bez zdrojů a příspěvek z diskuse.",
  helpAfterMs: 25_000,
  completion: "button",
  retry: "keep",
  retryText: () => "Pořadí ještě není úplně ono. Zvažte, kdo za kterým zdrojem stojí.",
  variantCount: 3,
  component: Component,
  mobile: {
    component: MobileComponent,
    hint: () => "Posouvejte zdroje šipkami nahoru a dolů, pak dejte Hotovo.",
  },
};
