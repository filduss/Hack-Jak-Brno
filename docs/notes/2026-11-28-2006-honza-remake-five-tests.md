# Five round tests remade after hand testing (5.1, 3.2, 1.3, 4.3, 3.4)
**Who:** Honza · **When:** 2026-11-28 20:06 · **Type:** decision

**Context:** Hand testing (area.level) showed five tests missing their purpose:
- **5.1:** choosing a printer is not problem solving.
- **3.2:** nobody knows SBAR.
- **1.3:** people did not notice the summary came from AI.
- **4.3:** editing the e-mail let people break it (delete recipients, attachments).
- **3.4:** the chart fix was not the "a little more advanced Excel" we wanted.

Each was redesigned against DigComp 3.0.

**Options and outcome (team picked 3.2 and 3.4 from three options each):**

**A5-L1-print-queue** (was `printer-offline`). The goal stays "print the document", with the ready printer preselected. The obstacle is now an older stuck job from a colleague that blocks the queue, and the fix is to cancel it. Basic 5.1: CS5.1.03 "identify common technical issues and follow instructions", LO5.1.05. Rejected: "find Print among look-alikes only" (too little problem) and "paper tray message" (physical, not digital).

**A3-L2-insert-from-mail** (was `structured-handover`). Copy the right two paragraphs of an e-mail into the two empty sections of a report or circular. This is DigComp's own definition of 3.2 ("integrate new information and content into existing … resources"), CS3.2.06 / LO3.2.09. Rejected: "format a notice with heading + bullets" (more 3.1) and "fill a template" (template choice, more typing).

**A1-L3-check-ai-summary.** Same mechanics, ID and scoring. The summary now sits in a distinct "✦ Asistent AI" side panel: AI badge, the banner "Tento text napsala umělá inteligence (AI), ne člověk", a request bubble and an answer bubble. The instruction itself now says that AI wrote the summary. The panel uses a violet hue, which is not one of our tokens. It is deliberate: AI must read as a different source from both the NIS (sky) and our app (teal). Meaning never relies on colour alone (badge + text).

**A4-L3-review-mail** (was `secure-send`). The colleague's draft is read-only. You mark each part that must not go out, then Hotovo. Each variant has 2 problems and at least one part that looks risky but is fine. Advanced 4.2 framed as "assist others to protect personal data" (CS4.2.18). Nothing can be sent any more, so there is no critical error; scoring as A1-L3 (false positives cost half a hit).

**A3-L4-conditional-format** (was `fix-chart`). Make out-of-range values highlight themselves: a rule on the whole value column via Podmíněné formátování. Graded by effect, so any equivalent rule counts. A manual fill does not solve it (it would not follow new values), and a rule on only part of the column scores 0.5. CS3.2.13 (advanced data visualisation) + CS3.4.17 (automate a routine task). Rejected: COUNTIF formula (typing-heavy in 39 s) and "fix a broken formula".

**Consequences:**
- Four test IDs changed, so old answers in a database keep their raw ID: labels fall back to the ID, and nothing breaks. They measured a different skill, so they should not mix with the new aggregates. We did not reseed production; the teammate who deploys decides whether to reseed the demo.
- No new stored data, so `/privacy` is unchanged (the server still gets only test id, outcome and duration).
- Admin focus and result tips no longer mention SBAR or charts.
- Still open: hand-time all five against the 25 s pass mark. The two-paste A3-L2 and the five-step A5-L1 are the tightest.

**Pitch angle:** "We tested with real staff and threw out what didn't measure the skill: nobody knows SBAR, but everyone copies a consultant's conclusion into a report. And the AI text now says plainly that it is AI."
