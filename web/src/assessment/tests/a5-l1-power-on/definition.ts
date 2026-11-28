import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import MobileComponent from "./MobileComponent";
import { WRONG_ACTIONS } from "./score";

// Basic 5.1: a common technical problem (a black screen) solved by telling the monitor from the computer
// (hardware basics, CS5.1.02) and switching on what is off by its power light (CS5.1.03, LO5.1.05).
// Replaced A5-L1-print-queue, whose printer problem moved up to L4 (docs/notes/2026-11-28-2136-honza-area5-remake.md).
// Phone layout: the same desk in portrait. There is no phone equivalent of a separate monitor and case,
// and switching a real phone on would mean leaving the browser, so the scene stays physical.
export const definition: TestDefinition = {
  id: "A5-L1-power-on",
  area: 5,
  level: 1,
  competences: [{ id: "5.1", refs: ["CS5.1.02", "CS5.1.03", "LO5.1.05"] }],
  ksa: ["skill"],
  aiLabel: "none",
  title: "The screen is black: switch on the monitor or the computer",
  instruction: () => "Obrazovka je černá. Zapněte, co je potřeba, abyste mohli pracovat.",
  hint: () => "Podívejte se na kontrolky u tlačítek napájení.",
  completion: "auto",
  wrongActions: WRONG_ACTIONS,
  variantCount: 3,
  component: Component,
  mobile: {
    component: MobileComponent,
  },
};
