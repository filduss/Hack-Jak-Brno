import type { TestDefinition } from "../../test-types";
import Component from "./Component";

export const definition: TestDefinition = {
  id: "A5-L1-printer-offline",
  area: 5,
  level: 1,
  competences: [{ id: "5.1", refs: ["CS5.1.03", "LO5.1.05", "LO5.1.06"] }],
  ksa: ["skill"],
  aiLabel: "none",
  title: "Print when the default printer is offline",
  instruction: () => "Vytiskněte zprávu pro pacienta.",
  help: () => "Výchozí tiskárna je odpojená. Rozbalte seznam tiskáren, vyberte tu, která je ‚připravená‘, a klikněte Tisknout.",
  timeLimitMs: 30_000,
  completion: "auto",
  variantCount: 3,
  component: Component,
};
