import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import MobileComponent from "./MobileComponent";

export const definition: TestDefinition = {
  id: "A1-L3-check-ai-summary",
  area: 1,
  level: 3,
  competences: [{ id: "1.2", refs: ["CS1.2.10", "CS1.2.13", "CS1.2.17", "LO1.2.16", "LO1.2.17", "LO1.2.26"] }, { id: "2.1" }],
  ksa: ["skill"],
  aiLabel: "explicit",
  title: "Spot the errors in an AI-generated summary of a table",
  instruction: () => "Shrnutí tabulky napsala umělá inteligence. Označte věty, které s tabulkou nesouhlasí.",
  hint: () => "AI se může mýlit. Až budete mít vše označené, klikněte Hotovo.",
  help: () => "Porovnejte každou větu od AI s řádkem v tabulce. Ukazujeme vám řádky, na které se vyplatí podívat. Nakonec klikněte Hotovo.",
  helpAfterMs: 25_000,
  completion: "button",
  retry: "keep",
  retryText: () => "Zatím to úplně nesedí. Porovnejte každou větu s tabulkou a pak dejte znovu Hotovo.",
  variantCount: 3,
  component: Component,
  mobile: {
    component: MobileComponent,
    hint: () => "AI se může mýlit. Až budete mít vše označené, dejte Hotovo.",
    help: () => "Přepínejte mezi Shrnutím od AI a Tabulkou, označte nesprávné věty a pak dejte Hotovo.",
  },
};
