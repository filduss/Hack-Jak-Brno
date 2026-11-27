# A2-L4-share-permissions — Set sharing permissions from a brief

| Field | Value |
|---|---|
| ID / folder | `A2-L4-share-permissions` → `web/src/assessment/tests/a2-l4-share-permissions/` |
| Area · level | 2 Communication · L4 Highly advanced |
| Competences | primary `2.2` (CS2.2.14 "facilitate complex sharing of information across a variety of digital technologies"; LO2.2.18); secondary `2.4` (CS2.4.12 design collaboration set-ups), `4.2` |
| K/S/A · AI label | skill · none |
| Time limit · pass time | 30 s · 25 s (brief + five settings) |
| Completion | button („Uložit“ in the share dialog) |
| Variants | 3 |
| Kit components | `Screen`, `Window`, `ChatApp` (read-only message), `SettingsPanel` (`Select`, `Toggle`, date input), `Dialog` |
| Effort | M |

## Why this test
Rolling out a NIS means shared folders with training material, migration checklists and test data, opened to doctors, nurses and an external vendor. Translating a short brief into a correct permission set, including time-limited external access and no public link, is a specialised task usually done by a few "super-users".

## Scenario and screen
Left: a chat message from the project lead (the brief). Right: the share dialog for a folder.

Brief (variant 0):
> „Ahoj, nasdílej prosím složku *NIS – podklady ke školení*: lékaři ať ji můžou upravovat, sestry jen číst a komentovat, dodavatel jen číst, a to do konce prosince. Nikdo jiný ne.“
> *(Doctors can edit, nurses only read and comment, the vendor only reads until the end of December. Nobody else.)*

```
┌ Sdílet „NIS – podklady ke školení“ ───────────────────┐
│ Skupina                 Oprávnění          Platnost do │
│ Lékaři INT-A            [Zobrazit   ▼]     [        ]  │
│ Sestry INT-A            [Upravovat  ▼]     [        ]  │
│ Dodavatel NIS (ext.)    [Upravovat  ▼]     [        ]  │
│ Odkaz pro kohokoli      [ ● zapnuto ]                  │
│                                         [ Uložit ]     │
└────────────────────────────────────────────────────────┘
```
Permission options: Bez přístupu / Zobrazit / Komentovat / Upravovat. Defaults are deliberately wrong.

Keyed settings (5):
1. Lékaři → Upravovat
2. Sestry → Komentovat (includes reading)
3. Dodavatel → Zobrazit
4. Dodavatel expiry → 31. 12. 2026 (date picker, or a preset button „Do konce měsíce“)
5. Public link → off

## Instruction (Czech)
> „Nastavte sdílení složky přesně podle zprávy vedoucí projektu.“ *(Set up the folder sharing exactly as the project lead's message says.)*

## Interaction
Selects, a date input with preset buttons („Do konce měsíce“, „30 dní“, „Bez omezení“), toggle, „Uložit“. Everything keyboard-operable.

## Variants
| Variant | Folder | Brief differs in |
|---|---|---|
| 0 | NIS – podklady ke školení | as above |
| 1 | Migrace dat – kontrolní seznamy | doctors read, nurses edit, vendor comment until end of January, no public link |
| 2 | Testovací scénáře NIS | ward heads edit, IT edit, vendor read for 30 days, everyone else no access, no public link |

Defaults are always wrong for at least 4 of the 5 keyed settings.

## Scoring (`score.ts`)
`score = correctKeyedSettings / 5`.
`criticalError` = public link left on **and** external party has more than read access (both mistakes together expose the folder widely).

| Behaviour | score |
|---|---|
| all five | 1.0 |
| everything but the expiry date | 0.8 → pass if fast, else ok |
| roles right, link still public | 0.8 (no critical unless vendor > read) |
| nothing changed | ≤ 0.2 + likely critical → fail |

`details`: `{ final, correct: number }`.

## Acceptance checklist
- [ ] Brief text and keyed answers live in `variants.ts`.
- [ ] Date presets compute "end of month" from a fixed fictional "today" per variant (do not use the real clock; keeps scoring deterministic).
- [ ] `score.test.ts` covers all five, four, critical combination.
