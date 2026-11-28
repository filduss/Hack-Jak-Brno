# A4-L2: two legitimate e-mails and an "E-mail je v pořádku" button
**Who:** Filip · **When:** 2026-11-28 20:26 · **Type:** decision

**Context:** Follows `2026-11-28-2008-filip-a4-l2-spot-the-clue.md` (four scams, click the clue). With every e-mail a scam and the task saying so, the person never has to decide whether an e-mail is a scam at all, which is the real-life skill.
**Options:** keep four scams (easier, but only tests finding the clue); add legit e-mails with an "okay" button (tests the decision too, still one click).
**Outcome:** 4 variants: 2 scams and 2 legitimate e-mails. The scams with no link (sender as the only clue) were dropped; both scams now have a wrong sender and an obvious scam URL, and clicking either one is enough (the hint says "Stačí jedna věc"). The legit e-mails come from @fnbrno.cz with an https://intranet.fnbrno.cz link and are solved only by the "E-mail je v pořádku" button below the e-mail. Clicking any other part, or the okay button on a scam, ends the task quietly (one try, never critical). Task line: "Je tento e-mail podvodný? Klikněte na to, co ho prozrazuje."
**Consequences:** `details` hold `picked` and `kind`. Help marks the sender (scam) or the okay button (legit). Result explanation updated. Still not checked visually (admin test lab needs a Microsoft sign-in).
**Pitch angle:** People learn to check where an e-mail comes from, and also to trust the hospital's real e-mails instead of being afraid of all of them.
