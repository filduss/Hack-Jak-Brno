# Separate phone and computer results (`Attempt.device`)
**Who:** Honza · **When:** 2026-11-28 21:51 · **Type:** decision

**Context:** Every one of the 20 round tests has a separate desktop and mobile version, and the tasks differ in layout and interaction. Until now, runs on both devices were stored identically and mixed together in admin aggregates and participant retake comparisons.
**Options:**
- Mix both devices in one admin view with a breakdown column: compares unlike tasks and lets an observer deduce a suppressed group's numbers by subtracting the visible part from the total.
- Infer device from User-Agent on the server: unnecessary fingerprinting and can disagree with the layout the runner actually rendered.
- **Store `"desktop" | "mobile"` on `Attempt` from the runner's `layout` and split admin views completely (chosen):** measures each task variant on its own terms without storing device fingerprints.
**Outcome:**
- `Attempt.device` (`"desktop" | "mobile"`, default `"desktop"` for historical rows) records the layout `useRunLayout()` picked from viewport size at run start. Server validates only these two values.
- **No mixed results in admin (D3):** ended-round pages, `/admin` overview trends, `/admin/stages`, and PDF exports always show one part at a time via a `Počítač | Telefon` switch (`?device=mobile`, default desktop), each aggregated and `MIN_GROUP_SIZE`-suppressed independently.
- **Round-wide items stay unsplit (D5):** `completedCount` (running round), `level0NotPassed` (Level 0 happens before the attempt), `Feedback`, and `MentorVolunteer` remain round-wide without a `device` field so unlinked questionnaire/mentor rows cannot be joined back to results.
- **Participant `/results` (D8):** "zlepšení od minula" compares only against the newest prior finished attempt on the same device.
**Consequences:**
- Updated `/privacy` data map and text, bumped `CONSENT_VERSION` to `2026-11-28.5`.
- `prisma/seed.ts` adds separate mobile groups (using an independent PRNG stream so desktop demo data stays identical) including a suppressed workplace (`BO`) on mobile.
**Pitch angle:** Phone and PC are measured as what they are: two different tasks, two separate pictures.
