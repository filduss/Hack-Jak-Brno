import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import MobileComponent from "./MobileComponent";

export const definition: TestDefinition = {
  id: "A2-L4-share-permissions",
  area: 2,
  level: 4,
  competences: [{ id: "2.2", refs: ["CS2.2.14", "LO2.2.18"] }, { id: "2.4", refs: ["CS2.4.12"] }, { id: "4.2" }],
  ksa: ["skill"],
  aiLabel: "none",
  title: "Set folder sharing permissions from a brief",
  instruction: () => "Nastavte sdílení složky přesně podle zprávy vedoucí projektu.",
  help: () => "Čtěte zprávu řádek po řádku a u každé skupiny nastavte právě to, co je ve zprávě. Dodavateli nastavte i platnost a vypněte odkaz pro kohokoli.",
  helpAfterMs: 25_000,
  completion: "auto",
  retry: "keep",
  retryText: () => "Sdílení ještě neodpovídá zprávě. Porovnejte ji řádek po řádku.",
  variantCount: 3,
  component: Component,
  mobile: {
    component: MobileComponent,
  },
};
