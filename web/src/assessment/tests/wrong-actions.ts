// The marked wrong buttons of every test, by test id (each test's score.ts WRONG_ACTIONS). Pure data,
// no components, so the results page can explain "what ended the task" without loading the tests.
import { WRONG_ACTIONS as A1L1 } from "./a1-l1-move-file/score";
import { WRONG_ACTIONS as A1L2 } from "./a1-l2-search-guideline/score";
import { WRONG_ACTIONS as A1L3 } from "./a1-l3-check-ai-summary/score";
import { WRONG_ACTIONS as A1L4 } from "./a1-l4-source-triage/score";
import { WRONG_ACTIONS as A2L1 } from "./a2-l1-send-file-chat/score";
import { WRONG_ACTIONS as A2L2 } from "./a2-l2-reply-all/score";
import { WRONG_ACTIONS as A2L3 } from "./a2-l3-meeting-settings/score";
import { WRONG_ACTIONS as A2L4 } from "./a2-l4-share-permissions/score";
import { WRONG_ACTIONS as A3L1 } from "./a3-l1-bold-allergy/score";
import { WRONG_ACTIONS as A3L2 } from "./a3-l2-insert-from-mail/score";
import { WRONG_ACTIONS as A3L3 } from "./a3-l3-sum-formula/score";
import { WRONG_ACTIONS as A3L4 } from "./a3-l4-conditional-format/score";
import { WRONG_ACTIONS as A4L1 } from "./a4-l1-lock-screen/score";
import { WRONG_ACTIONS as A4L2 } from "./a4-l2-phishing/score";
import { WRONG_ACTIONS as A4L3 } from "./a4-l3-review-mail/score";
import { WRONG_ACTIONS as A4L4 } from "./a4-l4-mfa-vishing/score";
import { WRONG_ACTIONS as A5L1 } from "./a5-l1-print-queue/score";
import { WRONG_ACTIONS as A5L2 } from "./a5-l2-adjust-setting/score";
import { WRONG_ACTIONS as A5L3 } from "./a5-l3-nis-wont-load/score";
import { WRONG_ACTIONS as A5L4 } from "./a5-l4-helpdesk-ticket/score";

export const WRONG_ACTIONS_BY_TEST: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  "A1-L1-move-file": A1L1,
  "A1-L2-search-guideline": A1L2,
  "A1-L3-check-ai-summary": A1L3,
  "A1-L4-source-triage": A1L4,
  "A2-L1-send-file-chat": A2L1,
  "A2-L2-reply-all": A2L2,
  "A2-L3-meeting-settings": A2L3,
  "A2-L4-share-permissions": A2L4,
  "A3-L1-bold-allergy": A3L1,
  "A3-L2-insert-from-mail": A3L2,
  "A3-L3-sum-formula": A3L3,
  "A3-L4-conditional-format": A3L4,
  "A4-L1-lock-screen": A4L1,
  "A4-L2-phishing": A4L2,
  "A4-L3-review-mail": A4L3,
  "A4-L4-mfa-vishing": A4L4,
  "A5-L1-print-queue": A5L1,
  "A5-L2-adjust-setting": A5L2,
  "A5-L3-nis-wont-load": A5L3,
  "A5-L4-helpdesk-ticket": A5L4,
};

/** The sentence for a wrong button that ended a test, or null when unknown. */
export function wrongActionText(testId: string, action: string | null | undefined): string | null {
  if (!action) return null;
  return WRONG_ACTIONS_BY_TEST[testId]?.[action] ?? null;
}
