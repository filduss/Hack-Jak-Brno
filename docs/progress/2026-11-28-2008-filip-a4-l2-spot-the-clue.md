# A4-L2 phishing rebuilt as "scam? point at the clue, or confirm it's okay"
**Who:** Filip · **When:** 2026-11-28 20:08 · **Area:** frontend

**Done:** A4-L2 shows one e-mail (desktop window / phone screen, shared `MailParts.tsx`) with every part clickable and an "E-mail je v pořádku" button below it. 4 variants: 2 scams (wrong sender and an obvious scam URL; clicking either one is enough) and 2 legitimate e-mails from fnbrno.cz (only the okay button solves). One try, never critical. Score tests rewritten; result explanation and tip updated. Typecheck, lint and all 264 assessment tests pass.
**Why this way:** docs/notes/2026-11-28-2008-filip-a4-l2-spot-the-clue.md, then docs/notes/2026-11-28-2012-filip-a4-l2-legit-variants.md
**Blockers / risks:** not checked in the browser yet (admin test lab needs Microsoft sign-in). Relies on the uncommitted `retry: "none"` runner mode from the A1-L2 change, so both go in together.
**Next:** try all 4 variants in the test lab on desktop and mobile; commit together with the A1-L2 change.
