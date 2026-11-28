import type { TestDefinition } from "../../test-types";
import Component from "./Component";

export const definition: TestDefinition = {
  id: "L0-gate",
  area: 0,
  level: 0,
  competences: [{ id: "0", refs: ["DigComp 3.0 §2.4.2"] }],
  ksa: ["skill"],
  aiLabel: "none",
  title: "Level 0 gate: tap, drag, type",
  instruction: () => "Tři jednoduché kroky na začátek.",
  help: () => "Stačí udělat, co říká velký nápis. Ukazujeme vám, kam klepnout.",
  helpAfterMs: 20_000,
  completion: "auto",
  retry: "reset",
  retryText: () => "Zkuste to prosím ještě jednou.",
  variantCount: 3,
  component: Component,
};
