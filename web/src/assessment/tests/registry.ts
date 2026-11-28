// Every test of the assessment. The runner picks `testFor(area, level)`.
import type { AreaId, Level, TestDefinition } from "../test-types";
import { definition as l0Gate } from "./l0-gate/definition";
import { definition as a1l1 } from "./a1-l1-move-file/definition";
import { definition as a2l1 } from "./a2-l1-send-file-chat/definition";
import { definition as a3l1 } from "./a3-l1-bold-allergy/definition";
import { definition as a4l1 } from "./a4-l1-lock-screen/definition";
import { definition as a5l1 } from "./a5-l1-print-queue/definition";
import { definition as a1l2 } from "./a1-l2-search-guideline/definition";
import { definition as a2l2 } from "./a2-l2-choose-channel/definition";
import { definition as a3l2 } from "./a3-l2-insert-from-mail/definition";
import { definition as a4l2 } from "./a4-l2-phishing/definition";
import { definition as a5l2 } from "./a5-l2-adjust-setting/definition";
import { definition as a1l3 } from "./a1-l3-check-ai-summary/definition";
import { definition as a2l3 } from "./a2-l3-meeting-settings/definition";
import { definition as a3l3 } from "./a3-l3-mail-rule/definition";
import { definition as a4l3 } from "./a4-l3-review-mail/definition";
import { definition as a5l3 } from "./a5-l3-nis-wont-load/definition";
import { definition as a1l4 } from "./a1-l4-source-triage/definition";
import { definition as a2l4 } from "./a2-l4-share-permissions/definition";
import { definition as a3l4 } from "./a3-l4-conditional-format/definition";
import { definition as a4l4 } from "./a4-l4-mfa-vishing/definition";
import { definition as a5l4 } from "./a5-l4-assistive-match/definition";

export const ALL_TESTS: TestDefinition[] = [l0Gate, a1l1, a2l1, a3l1, a4l1, a5l1, a1l2, a2l2, a3l2, a4l2, a5l2, a1l3, a2l3, a3l3, a4l3, a5l3, a1l4, a2l4, a3l4, a4l4, a5l4];

export function findTest(id: string): TestDefinition {
  const t = ALL_TESTS.find((x) => x.id === id);
  if (!t) throw new Error(`Unknown test ${id}`);
  return t;
}

/** The one test of an area × level cell (D1). */
export function testFor(area: AreaId, level: Level): TestDefinition {
  const t = ALL_TESTS.find((x) => x.area === area && x.level === level);
  if (!t) throw new Error(`No test for area ${area} level ${level}`);
  return t;
}
