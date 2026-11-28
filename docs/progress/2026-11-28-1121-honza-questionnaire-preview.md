# Admin preview of the questionnaire after the test
**Who:** honza · **When:** 2026-11-28 11:21 · **Area:** frontend

**Done:** New admin tab **Dotazník po testu** (`/admin/questionnaire`). It shows the three bands (Nabídka podpory / Jen hodnocení / Nabídka mentoringu) with their rules and question order. You pick a band and click through the real questionnaire. At the end it shows what the live form would have stored: the `Feedback` row, the `MentorVolunteer` entry, and that the SPIS answer is not stored.
**Why this way:** Management and the team should see exactly what staff are asked without taking a test. The page reuses the real `FollowupForm` with an optional `simulate` callback, so the preview can't drift from what staff see. The "would be stored" summary uses the same `parseFollowupInput` / `hasFeedback` as `submitFollowup`. Band rules are written out from the config thresholds. The page reads no answers and writes nothing, so the privacy rules are unchanged.
**Blockers / risks:** The rule text on the page repeats `assessment/followup.ts` in words. If the rule's shape changes (not only the thresholds), update the page.
**Next:** Show it to management with the SPIS and mentor paths. Filip's privacy review can use the "Neukládá se" panel.
**Pitch angle:** "Management can try the questionnaire themselves and see what is stored, and what deliberately isn't."
