# Progress: Mobile versions of all 20 area tests

**Timestamp:** 2026-11-28 17:31  
**Author:** honza  
**Branch:** `feature/round-tests`

## Done
- Created native portrait `MobileComponent.tsx` implementations and wired `definition.mobile` across all 20 area tests (`A1-L1`–`A5-L4`):
  - **Level 1 (`c4dc0a4`):** `A1-L1` move-file (tap/action-sheet moves, shared `folderOrder()`), `A2-L1` send-file-chat (`ChatThread` + `BottomSheet` attachment picker), `A3-L1` bold-allergy (word-token toggle + floating **B**/*I*/U bar), `A4-L1` lock-screen (ward phone NIS screen + profile `ActionSheet` + 500 ms lock overlay), `A5-L1` printer-offline (print preview + `SelectRow`/`OptionSheet` printers).
  - **Level 2 (`76f14e4`):** `A1-L2` search-guideline (`SearchField` + filter `Chip`s/`OptionSheet`s + doc reader), `A2-L2` choose-channel (radiogroup cards), `A3-L2` structured-handover (unplaced cards + `"Kam to patří?"` `OptionSheet`), `A4-L2` phishing (`MailRead` tap-to-reveal sender + link target `BottomSheet` + `ActionSheet` report), `A5-L2` adjust-setting (sticky note + live preview card + stepper/switches, `methods` includes `"mobile"`, `sound`/`autoBrightness` unrelated switches).
  - **Level 3 (`65673a8`):** `A1-L3` check-ai-summary (`Segmented` Shrnutí AI / Výsledky), `A2-L3` meeting-settings (`SelectRow`/`SwitchRow`/participant `TrashIcon` + `BottomBar`), `A3-L3` mail-rule (condition cards + action checkboxes + live `Náhled` list), `A4-L3` secure-send (Komu/Kopie/Přílohy `BottomSheet` pickers + Šifrovat switch), `A5-L3` nis-wont-load (extracted shared pure reducer `logic.ts` + `logic.test.ts` + phone browser chrome + interactive `StatusStrip` quick settings).
  - **Level 4:** `A1-L4` source-triage (rank list with ↑/↓ `IconButton`s calling `nudge`), `A2-L4` share-permissions (collapsible brief banner + group sections), `A3-L4` fix-chart (responsive `MiniChart` + `Section` settings), `A4-L4` mfa-vishing (incoming-call + MFA push card + `CheckRow`s with immediate critical trigger), `A5-L4` assistive-match (profile cards + `BottomSheet` tool checkboxes).
- Adapted phone-neutral phrasing in `web/src/assessment/result-detail.ts` for `A4-L1` and `A5-L3` when `layout === "mobile"`.
- Extended `web/src/assessment/tests/definitions.test.ts` to assert every area test (`area !== 0`) defines `mobile.component` and valid mobile copy overrides.
