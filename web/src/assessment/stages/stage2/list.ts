// Stage 2: the fixed list of mock-PC simulator tasks, easy to harder, 2 per DigComp area
// (★ = drawn in the NIS window). Why these 10: docs/notes/2026-11-28-1345-jakub-stage2-simulators.md.
// The other 11 tests stay on /assessment/dev as a reference.
export const STAGE2_TESTS = [
  "A4-L1-lock-screen", // ★ 4 · Basic
  "A5-L1-printer-offline", // ★ 5 · Basic
  "A2-L1-send-file-chat", // 2 · Basic
  "A3-L1-bold-allergy", // 3 · Basic
  "A1-L2-search-guideline", // 1 · Intermediate
  "A2-L2-choose-channel", // 2 · Intermediate
  "A3-L2-structured-handover", // ★ 3 · Intermediate
  "A4-L2-phishing", // 4 · Intermediate
  "A5-L2-adjust-setting", // ★ 5 · Intermediate
  "A1-L3-check-ai-summary", // ★ 1 · Advanced
] as const;
