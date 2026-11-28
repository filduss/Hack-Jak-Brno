import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import { WRONG_ACTIONS } from "./score";
import MobileComponent from "./MobileComponent";

// Advanced 5.1: help others diagnose a technical problem (CS5.1.09, CS5.1.11) by turning what is known
// into a report IT can act on, without passwords or personal data (4.2). Moved from L4 without the
// urgency choice (team, 2026-11-28): docs/notes/2026-11-28-2136-honza-area5-remake.md.
export const definition: TestDefinition = {
  id: "A5-L3-helpdesk-ticket",
  area: 5,
  level: 3,
  competences: [
    { id: "5.1", refs: ["CS5.1.09", "CS5.1.10", "CS5.1.11"] },
    { id: "4.2", refs: ["CS4.2.18"] },
  ],
  ksa: ["skill"],
  aiLabel: "none",
  title: "Report a colleague's technical problem to the IT helpdesk",
  instruction: () => "Nahlaste problém z pracoviště na IT. Vyberte, co IT potřebuje vědět.",
  hint: () => "Do požadavku dejte jen to, co IT pomůže problém vyřešit. Pak klikněte Odeslat.",
  completion: "auto",
  wrongActions: WRONG_ACTIONS,
  variantCount: 3,
  component: Component,
  mobile: {
    component: MobileComponent,
    hint: () => "Do požadavku dejte jen to, co IT pomůže problém vyřešit. Pak klepněte na Odeslat.",
  },
};
