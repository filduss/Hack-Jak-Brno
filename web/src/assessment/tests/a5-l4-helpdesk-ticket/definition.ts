import type { TestDefinition } from "../../test-types";
import Component from "./Component";
import MobileComponent from "./MobileComponent";

// Highly advanced 5.1: assist others to solve a technical problem (CS5.1.09) and help them get support
// (CS5.1.11) by turning what is known into a report IT can act on, without passwords or personal data
// (4.2). Replaced A5-L4-assistive-match: docs/notes/2026-11-28-2023-honza-helpdesk-ticket.md.
export const definition: TestDefinition = {
  id: "A5-L4-helpdesk-ticket",
  area: 5,
  level: 4,
  competences: [{ id: "5.1", refs: ["CS5.1.09", "CS5.1.10", "CS5.1.11", "LO5.1.12"] }, { id: "4.2", refs: ["CS4.2.18"] }],
  ksa: ["skill"],
  aiLabel: "none",
  title: "Report a colleague's technical problem to the IT helpdesk",
  instruction: () => "Nahlaste problém z pracoviště na IT. Vyberte, co IT potřebuje vědět, a nastavte naléhavost.",
  hint: () => "Do požadavku dejte jen to, co IT pomůže problém vyřešit. Pak klikněte Odeslat.",
  help: () =>
    "IT potřebuje přesné znění hlášky, číslo počítače nebo tiskárny či přihlašovací jméno, kdy to začalo nebo co už jste zkusili a zda to jinde funguje. Hesla a údaje o pacientech či kolezích nikdy neposílejte. Naléhavost vyberte podle popisu u každé volby.",
  helpAfterMs: 25_000,
  completion: "auto",
  retry: "keep",
  retryText: () => "Požadavek ještě není úplně ono. Zkontrolujte, co v něm je, co chybí a jak je naléhavý.",
  variantCount: 3,
  component: Component,
  mobile: {
    component: MobileComponent,
    hint: () => "Do požadavku dejte jen to, co IT pomůže problém vyřešit. Pak klepněte na Odeslat.",
  },
};
