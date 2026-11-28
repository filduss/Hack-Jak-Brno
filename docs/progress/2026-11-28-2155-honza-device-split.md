# Separate phone and computer results (`Attempt.device`)
**Who:** Honza · **When:** 2026-11-28 21:55 · **Area:** backend + frontend

**Done:** Added `Attempt.device` (`"desktop" | "mobile"`, default `"desktop"` for historical rows) set by `submitAssessment` from the runner's `layout`. Admin overview (`/admin`), ended round pages (`/admin/rounds/[id]`), readiness stages (`/admin/stages`), and Typst PDF reports/filenames (`-pocitac` / `-telefon`) now separate **Počítač** and **Telefon** via `?device=mobile` with independent `MIN_GROUP_SIZE` suppression and no mixed results. `completedCount`, `level0NotPassed`, `Feedback`, and `MentorVolunteer` stay round-wide. `/results` compares "zlepšení od minula" only within the same device, `/privacy` + `CONSENT_VERSION` (`2026-11-28.5`) are updated, and `prisma/seed.ts` seeds mobile demo groups (including suppressed `BO`).
**Why this way:** `docs/notes/2026-11-28-2151-honza-device-split.md` (desktop and phone tests are different tasks, and a combined total next to a suppressed part would leak small-group counts).
**Blockers / risks:** Chrome remote debugging (`DevToolsActivePort`) was unavailable here, so interactive browser verification in Chrome remains to be run locally.
**Next:** deploy manually to apply the new column (db push), no reseed needed unless the team wants phone demo data live; run the Step 10 browser checks locally.
**Pitch angle:** Phone and PC are measured as what they are: two different tasks, two separate pictures.
