import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import MobileComponent from "./MobileComponent";

export const definition: TestDefinition = {
  id: "A3-L4-fix-chart",
  area: 3,
  level: 4,
  competences: [{ id: "3.2", refs: ["CS3.2.13", "LO3.2.23"] }, { id: "1.2" }, { id: "3.1" }],
  ksa: ["skill"],
  aiLabel: "none",
  title: "Fix a misleading chart for a management report",
  instruction: () => "Graf půjde vedení. Upravte, co je na něm zavádějící, a vložte ho do zprávy.",
  help: () => "Sloupcový graf má mít osu Y od nuly, měsíce či týdny mají jít po sobě, titulek musí odpovídat datům a vývoj v čase se neukazuje koláčem. Zvýraznili jsme, co upravit.",
  helpAfterMs: 25_000,
  completion: "auto",
  retry: "keep",
  retryText: () => "Graf ještě něco zkresluje. Projděte ho znovu, než ho vložíte.",
  variantCount: 3,
  component: Component,
  mobile: {
    component: MobileComponent,
  },
};
