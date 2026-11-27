import type { TestDefinition } from "../../test-types";
import Component from "./Component";

export const definition: TestDefinition = {
  id: "A2-L2-choose-channel",
  area: 2,
  level: 2,
  competences: [{ id: "2.1", refs: ["CS2.1.08", "LO2.1.15", "LO2.1.19"] }, { id: "2.5" }],
  ksa: ["skill"],
  aiLabel: "none",
  title: "Pick the right communication channel",
  instruction: () => "Jak to sdělíte? Přetáhněte každou situaci k nejvhodnějšímu kanálu.",
  help: () => "Co je naléhavé, řešte telefonem. Informaci pro celý tým dejte do týmového chatu. Formální žádost s přílohou pošlete e-mailem.",
  timeLimitMs: 30_000,
  completion: "auto",
  variantCount: 3,
  component: Component,
};
