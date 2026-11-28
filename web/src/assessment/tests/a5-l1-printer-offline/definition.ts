import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import MobileComponent from "./MobileComponent";

export const definition: TestDefinition = {
  id: "A5-L1-printer-offline",
  area: 5,
  level: 1,
  competences: [{ id: "5.1", refs: ["CS5.1.03", "LO5.1.05", "LO5.1.06"] }],
  ksa: ["skill"],
  aiLabel: "none",
  title: "Print when the default printer is offline",
  instruction: () => "Vytiskněte zprávu pro pacienta.",
  help: () => "Nastavená tiskárna teď netiskne. Rozbalte seznam tiskáren, vyberte tu s označením ‚připravená‘ a klikněte Tisknout. Ukazujeme vám, kam kliknout.",
  helpAfterMs: 20_000,
  completion: "auto",
  retry: "reset",
  retryText: () => "Zpráva zatím není vytištěná na papír. Zkuste to ještě jednou.",
  variantCount: 3,
  component: Component,
  mobile: {
    component: MobileComponent,
    help: () => "Nastavená tiskárna teď netiskne. Klepněte na Tiskárna, vyberte tu s označením ‚Připravená‘ a klepněte na Tisknout.",
  },
};
