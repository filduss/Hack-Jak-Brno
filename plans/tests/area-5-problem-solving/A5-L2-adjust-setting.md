# A5-L2-adjust-setting — Adjust the screen to a person's need

| Field | Value |
|---|---|
| ID / folder | `A5-L2-adjust-setting` → `web/src/assessment/tests/a5-l2-adjust-setting/` |
| Area · level | 5 Problem solving · L2 Intermediate |
| Competences | primary `5.2` (CS5.2.06 "adjust features of one's digital environment to suit one's own and others' needs"; LO5.2.09); secondary `5.1` (CS5.1.07 adjust settings), `4.3` (variant 1: wellbeing at night) |
| K/S/A · AI label | skill · implicit (dictation uses speech recognition) |
| Time limit · pass time | 30 s · 20 s |
| Completion | button („Hotovo“) |
| Variants | 3 (each a different need) |
| Kit components | `Screen`, `NisWindow` (with a „Zobrazit“ menu), `SettingsPanel` (`Slider`, `Toggle`) |
| Effort | M |

## Why this test
The new NIS will be used by people with very different eyesight, hands and working hours. Knowing that the environment can be adapted, and finding where, makes the difference between "I can't use this" and "this works for me".

## Scenario and screen
`NisWindow` with a long text (a nursing plan) in small font. A yellow sticky note on the screen carries the person's need (the variant). Two ways to the settings:
- menu „Zobrazit“ → „Lupa“ submenu (100 / 125 / 150 / 200 %) and „Tmavý režim“;
- ⚙ icon in the title bar → `SettingsPanel`: Velikost textu (slider 80–200 %), Tmavý režim (toggle), Noční světlo (toggle), Diktování (toggle), Vysoký kontrast (toggle).
- Keyboard: Ctrl + `+` / Ctrl + `-` while the frame has focus changes the zoom (call `preventDefault` so the browser does not zoom; verify in Chrome and Firefox).

## Instruction (Czech)
> „Kolegyně vám nechala vzkaz. Upravte počítač podle její potřeby a klikněte Hotovo.“ *(A colleague left you a note. Adjust the computer to her need and click Done.)*

## Variants
| Variant | Sticky note (Czech) | Keyed setting(s) | Acceptable |
|---|---|---|---|
| 0 | „Na tohle písmo už nevidím, je moc malé.“ | text size / zoom | ≥ 125 % and ≤ 200 % |
| 1 | „V noci mě ta bílá obrazovka strašně oslňuje.“ | dark mode **or** night light | either on |
| 2 | „Po operaci ruky píšu jen pomalu jednou rukou.“ | dictation | on |

## Scoring (`score.ts`)
- keyed need satisfied → base 1.0; not satisfied → 0.
- Each **unrelated** setting changed and left changed: −0.2 (e.g. turning on high contrast for the dictation variant). Neutral if switched back.
- Variant 0 partial: zoom 110–124 % → 0.5.
- clamp 0..1.

| Behaviour | score |
|---|---|
| right setting only | 1.0 |
| right setting + one unrelated change | 0.8 → pass if fast |
| right setting + two unrelated changes | 0.6 → ok |
| only unrelated changes | 0 → fail |

`details`: `{ final settings, method: "menu" | "panel" | "shortcut", unrelatedChanges }`.

## Acceptance checklist
- [ ] All three routes (menu, panel, shortcut) work and change the visible text.
- [ ] Ctrl + / Ctrl − inside the frame does not zoom the whole browser page.
- [ ] Dark mode/night light visibly change the NIS window only (not the runner).
- [ ] `score.test.ts` covers each variant and the unrelated-change penalty.
