# Area 5 tests remade (power on, ticket at L3, printer trouble at L4)
**Who:** Honza · **When:** 2026-11-28 21:36 · **Area:** frontend

**Done:** Area 5 now runs A5-L1-power-on (new desk scene: switch on the monitor and/or computer), A5-L2-adjust-setting (unchanged), A5-L3-helpdesk-ticket (moved from L4, urgency removed) and A5-L4-printer-trouble (from the old print queue, with 3 causes and no on-screen pointer). Desktop and phone layouts, marked wrong buttons (one-try engine), "Podrobně" checks and result tips for all three. NIS-won't-load removed. Rebuilt on top of the one-try engine after it landed mid-work. 328 unit tests pass, tsc and eslint clean. Checked in the dev sandbox at desktop 1366 and phone 390×844 / 360×640.
**Why this way:** docs/notes/2026-11-28-2136-honza-area5-remake.md
**Blockers / risks:** L4's "print to the offline printer" is an instant fail in one variant; watch it in hand tests.
**Next:** hand-test L1 and L4 with someone who has not seen them.
**Pitch angle:** The same printer problem appears at L1 (old) and L4 (new): the difference between levels is guidance versus diagnosis.
