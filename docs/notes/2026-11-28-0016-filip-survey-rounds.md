# Survey rounds with one shared code replace per-person access codes
**Who:** filip · **When:** 2026-11-28 00:16 · **Type:** decision

**Context:** Filip asked for the admin to run "průzkumy" (survey rounds): each has a start date, an end date and one code that is the same for everybody. The code stops working when the round ends (by date or by hand). Results are shown per round only after it ends, with an overview across rounds and full create / edit / end / delete.

**Options:**
- Keep per-person codes and add rounds on top: personal history across rounds stays possible, but someone still has to hand out and track hundreds of slips, and whoever hands them out could link codes to people.
- One shared code per round (chosen): a poster or an e-mail is enough, and the code says nothing about who someone is.

**Outcome:** a `Round` table (name, unique code, `startDate`/`endDate` as calendar days in Europe/Prague, optional `endedAt`). Entering a round code creates a fresh participant (a random session id) in that round; re-entering it in the same browser continues the same session. Rules:
- **Code works only while the round runs.** Before the start it says when the round begins; after the end it says the round has ended. A person still mid-way when the round ends sees "Průzkum už skončil" and nothing more is recorded. A person who already finished keeps seeing their own result.
- **Results only after the end.** While a round runs, admin sees only how many people finished. Live results would let a manager match a fresh answer to the person who just did it.
- **Ended rounds are final.** Only the name can be edited, so results already seen cannot change. Extending an ended round is not possible: create a new one.
- **Suppression** as before: a round or a workplace with fewer than 5 people is hidden, and the exact small count is not shown.
- **Codes:** a random 6-character suggestion, or the admin types their own (4–20 letters or digits; accents and spaces are dropped, so "Zima 26" becomes `ZIMA26`). Codes are unique across all rounds, including ended ones.
- **Delete** removes the round with all its answers (cascade); it asks once more first.

**Consequences:**
- Personal progress across rounds is gone; "zlepšení od minula" now works only for a retake in the same browser session. Progress over time is shown to management per area and round, which is what the brief asks for ("sledovat posun v čase") at the aggregate level.
- One person can take part twice in a round from two browsers and count twice. Acceptable for screening, and the price of not identifying anyone.
- A guessable custom code (e.g. `ZIMA`) lets outsiders submit answers. The suggested random code avoids that; no rate limiting yet.
- Migration `20261128000500_survey_rounds` drops the old (synthetic) participants. After pulling: `npm run db:migrate && npm run db:seed`, and restart `npm run dev` (the running server keeps the old DB client in memory).
- Demo: code `DEMO` (running round "Zima 2026"); three ended rounds with an improving trend; one planned round.
- Charts follow the dataviz rules: one column chart per area across rounds (newest in the accent, earlier in gray, fixed 0–100 % scale), a meter list per round, a table twin for the charts, hover and keyboard focus show values.

**Pitch angle:** "Nobody gets a personal code. One code per survey, results only after it closes, and only for groups of 5 or more. The hospital sees where to send training, never who."
