import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import MobileComponent from "./MobileComponent";
import { VARIANTS } from "./variants";

export const definition: TestDefinition = {
  id: "A4-L1-lock-screen",
  area: 4,
  level: 1,
  competences: [
    { id: "4.1", refs: ["CS4.1.04", "LO4.1.06"] },
    { id: "4.2", refs: ["CS4.2.01"] },
  ],
  ksa: ["skill"],
  aiLabel: "none",
  title: "Leave the workstation safely (lock the screen)",
  instruction: (v) => VARIANTS[v].instruction,
  help: () => "Klikněte vlevo dole na Start a zvolte Zamknout. K počítači se nikdo nedostane a po návratu budete pokračovat tam, kde jste skončili. Ukazujeme vám, kam kliknout.",
  helpAfterMs: 15_000,
  completion: "auto",
  retry: "reset",
  retryText: () => "Zkuste jinou možnost. Počítač má zůstat chráněný a vaše práce rozdělaná.",
  variantCount: 1,
  component: Component,
  mobile: {
    component: MobileComponent,
    instruction: (v) => VARIANTS[v].instruction.replace("s počítačem", "se zařízením"),
    help: () => "Klepněte vpravo nahoře na svůj profil a zvolte Zamknout.",
  },
};
