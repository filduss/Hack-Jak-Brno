# A2-L3-meeting-settings — Secure an online case meeting

| Field | Value |
|---|---|
| ID / folder | `A2-L3-meeting-settings` → `web/src/assessment/tests/a2-l3-meeting-settings/` |
| Area · level | 2 Communication · L3 Advanced |
| Competences | primary `2.4` (CS2.4.08 "proportionate and ethical use of digital technologies and human-AI collaboration processes"; LO2.4.13, LO2.4.16); secondary `4.2` (CS4.2.09 careful handling of others' personal data), `2.6` |
| K/S/A · AI label | skill · **explicit** (AI note-taker) |
| Time limit · pass time | 30 s · 25 s (four settings to read and judge) |
| Completion | button („Uložit schůzku“ inside the dialog) |
| Variants | 3 |
| Kit components | `Screen`, `Window`, `SettingsPanel` (`Toggle`, `Select`), participant chips |
| Effort | M |

## Why this test
Video calls for case conferences and multidisciplinary meetings are routine. Default settings of meeting tools (public links, auto-recording, AI transcription) can leak sensitive patient information. DigComp 3.0 uses exactly this AI note-taker example (Box 3, example II).

## Scenario and screen
A "Nová schůzka" dialog, pre-filled with risky defaults.

```
┌ Nová schůzka ─────────────────────────────────────────┐
│ Název: Případová konference – pacient z pokoje 8       │
│ Účastníci: [MUDr. Malý ×] [Bc. Dvořáková ×]            │
│            [petr.maly.soukromy@email.example ×]        │
│ Přístup přes odkaz:  [Kdokoli s odkazem ▼]             │
│ Nahrávat schůzku:    [ ● zapnuto ]                     │
│ AI zápis a přepis:   [Zapnuto ▼]                        │
│ Čekárna:             [ ○ vypnuto ]                     │
│                                   [ Uložit schůzku ]   │
└────────────────────────────────────────────────────────┘
```

Keyed fixes (4):
1. Link access → „Pouze pozvaní“ (from „Kdokoli s odkazem“).
2. Recording → off.
3. AI note-taker → „Vypnuto“ **or** „Zapnuto jen se souhlasem všech účastníků“ (both correct; plain „Zapnuto“ wrong).
4. Remove the colleague's private e-mail address (the same colleague is already invited via the work address).

Non-keyed: waiting room (Čekárna) on/off is neutral.

## Instruction (Czech)
> „Nastavte schůzku o pacientovi tak, aby byla bezpečná, a uložte ji.“ *(Set up the meeting about a patient so it is safe, and save it.)*

## Interaction
Standard toggles/selects; × on a participant chip removes it; „Uložit schůzku“ completes. All controls keyboard-operable.

## Variants
| Variant | Meeting | Risky participant | Which defaults are risky |
|---|---|---|---|
| 0 | case conference, room 8 | colleague's private address | all four |
| 1 | multidisciplinary team meeting about a child patient | external address of a pharma sales rep „obchod@lekarna-plus.example“ | link, AI, participant (recording already off; keyed only if turned on) |
| 2 | morbidity & mortality review | a former employee's address | link, recording, participant (AI already „jen se souhlasem“) |

The number of keyed items varies (3 or 4); the score is normalised.

## Scoring (`score.ts`)
State: all setting values + participants.
For each keyed item: 1 if in the safe state at save time.
`score = safeItems / keyedItems`. Turning a safe default into a risky one (e.g. switching AI from „jen se souhlasem“ to „Zapnuto“) makes that item count as a keyed item in the risky state.
`criticalError`: none (all of these are "risky", none alone is an immediate harm).

| Behaviour (variant 0) | score |
|---|---|
| all four fixed | 1.0 |
| everything except the private address | 0.75 → ok |
| only link fixed | 0.25 → fail |

`details`: `{ final: { linkAccess, recording, aiNotes, participants }, safeItems, keyedItems }`.

## Acceptance checklist
- [ ] Both safe AI options count as correct.
- [ ] Variant-specific keyed sets are encoded in `variants.ts`, not in the component.
- [ ] All email addresses use `.example` or invented domains.
- [ ] `score.test.ts` covers all fixed, partial, none, and "made a safe default risky".
