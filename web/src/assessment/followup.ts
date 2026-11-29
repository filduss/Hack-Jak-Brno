// Which follow-up questions someone gets after the test. A plain, explainable rule on the area
// levels (AI Act: no model, nothing inferred from behaviour). The band only picks questions;
// it never decides anything and is not stored with the person's results. Admin sees it only as a
// share of questionnaire responses (Feedback.band), never per person.
//
//   support: at least half of the measured areas are Začínáte / Základní
//            -> asked how they see the change, offered SPIS (confidential peer support)
//   share:   every measured area is Středně pokročilá or higher and at least 2 are Pokročilá+
//            -> asked whether they would like to help colleagues as an IT mentor
//   middle:  everyone else (also: nothing measured) -> only the common questions
import { levelRank } from "./areas";
import { FOLLOWUP_SHARE_MIN_ADVANCED, FOLLOWUP_SUPPORT_MIN_SHARE } from "./config";
import type { AreaScores } from "./scoring";

export type FollowupBand = "support" | "middle" | "share";
export const FOLLOWUP_BANDS: FollowupBand[] = ["support", "middle", "share"];

const BASIC = levelRank("basic");
const INTERMEDIATE = levelRank("intermediate");
const ADVANCED = levelRank("advanced");

export function followupBand(scores: AreaScores): FollowupBand {
  const ranks = Object.values(scores).map(levelRank);
  if (ranks.length === 0) return "middle";
  const low = ranks.filter((r) => r <= BASIC).length;
  if (low >= ranks.length * FOLLOWUP_SUPPORT_MIN_SHARE) return "support";
  const advanced = ranks.filter((r) => r >= ADVANCED).length;
  if (ranks.every((r) => r >= INTERMEDIATE) && advanced >= FOLLOWUP_SHARE_MIN_ADVANCED) return "share";
  return "middle";
}
