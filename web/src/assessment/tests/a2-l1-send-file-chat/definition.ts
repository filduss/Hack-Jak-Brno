import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import MobileComponent from "./MobileComponent";
import { VARIANTS } from "./variants";

export const definition: TestDefinition = {
  id: "A2-L1-send-file-chat",
  area: 2,
  level: 1,
  competences: [
    { id: "2.2", refs: ["CS2.2.06", "LO2.2.07"] },
    { id: "2.1", refs: ["CS2.1.01", "LO2.1.10"] },
  ],
  ksa: ["skill"],
  aiLabel: "none",
  title: "Send the requested file in a chat",
  instruction: () => "Pošlete soubor, o který vás kolega v chatu žádá.",
  help: (v) => `${VARIANTS[v].help} Ukazujeme vám, kam kliknout.`,
  helpAfterMs: 20_000,
  completion: "auto",
  retry: "reset",
  retryText: () => "Kolega potřebuje jiný soubor. Přečtěte si znovu jeho zprávu.",
  variantCount: 3,
  component: Component,
  mobile: {
    component: MobileComponent,
    help: (v) => VARIANTS[v].helpMobile,
  },
};
