// Server-safe metadata of every test: what the server stores with an answer.
// The registry (./registry.ts) imports the React components; server actions and the seed script
// use this list instead. catalogue.test.ts keeps both in sync.
import type { AreaId, TaskLevel } from "../types";
import type { Level } from "../test-types";

export type CatalogueEntry = { id: string; area: AreaId; level: Level; competence: string };

export const LEVEL_KEY: Record<Level, TaskLevel> = {
  1: "basic",
  2: "intermediate",
  3: "advanced",
  4: "highly_advanced",
};

/** Assessment tests (Level 0 gate excluded: it runs on /check, outside the adaptive run). */
export const CATALOGUE: CatalogueEntry[] = [
  { id: "A1-L1-move-file", area: 1, level: 1, competence: "1.3" },
  { id: "A1-L2-search-guideline", area: 1, level: 2, competence: "1.1" },
  { id: "A1-L3-check-ai-summary", area: 1, level: 3, competence: "1.2" },
  { id: "A1-L4-source-triage", area: 1, level: 4, competence: "1.2" },
  { id: "A2-L1-send-file-chat", area: 2, level: 1, competence: "2.2" },
  { id: "A2-L2-choose-channel", area: 2, level: 2, competence: "2.1" },
  { id: "A2-L3-meeting-settings", area: 2, level: 3, competence: "2.4" },
  { id: "A2-L4-share-permissions", area: 2, level: 4, competence: "2.2" },
  { id: "A3-L1-bold-allergy", area: 3, level: 1, competence: "3.2" },
  { id: "A3-L2-insert-from-mail", area: 3, level: 2, competence: "3.2" },
  { id: "A3-L3-mail-rule", area: 3, level: 3, competence: "3.4" },
  { id: "A3-L4-conditional-format", area: 3, level: 4, competence: "3.2" },
  { id: "A4-L1-lock-screen", area: 4, level: 1, competence: "4.1" },
  { id: "A4-L2-phishing", area: 4, level: 2, competence: "4.2" },
  { id: "A4-L3-review-mail", area: 4, level: 3, competence: "4.2" },
  { id: "A4-L4-mfa-vishing", area: 4, level: 4, competence: "4.1" },
  { id: "A5-L1-print-queue", area: 5, level: 1, competence: "5.1" },
  { id: "A5-L2-adjust-setting", area: 5, level: 2, competence: "5.2" },
  { id: "A5-L3-nis-wont-load", area: 5, level: 3, competence: "5.1" },
  { id: "A5-L4-assistive-match", area: 5, level: 4, competence: "5.2" },
];

export function catalogueEntry(id: string): CatalogueEntry | undefined {
  return CATALOGUE.find((t) => t.id === id);
}
