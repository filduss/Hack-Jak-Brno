import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import MobileComponent from "./MobileComponent";

export const definition: TestDefinition = {
  id: "A2-L3-meeting-settings",
  area: 2,
  level: 3,
  competences: [{ id: "2.4", refs: ["CS2.4.08", "LO2.4.13", "LO2.4.16"] }, { id: "4.2", refs: ["CS4.2.09"] }, { id: "2.6" }],
  ksa: ["skill"],
  aiLabel: "explicit",
  title: "Secure an online case meeting (AI note-taker, link, recording)",
  instruction: () => "Nastavte schůzku o pacientovi tak, aby byla bezpečná, a uložte ji.",
  help: () => "Schůzka o pacientovi: přístup jen pro pozvané, bez nahrávání, AI zápis vypnout nebo jen se souhlasem a odebrat soukromé či cizí adresy.",
  helpAfterMs: 25_000,
  completion: "auto",
  retry: "keep",
  retryText: () => "Schůzka ještě není úplně bezpečná. Projděte nastavení a účastníky znovu.",
  variantCount: 3,
  component: Component,
  mobile: {
    component: MobileComponent,
  },
};
