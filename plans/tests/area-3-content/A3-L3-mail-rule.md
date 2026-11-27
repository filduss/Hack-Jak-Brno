# A3-L3-mail-rule — Automate a routine with an e-mail rule

| Field | Value |
|---|---|
| ID / folder | `A3-L3-mail-rule` → `web/src/assessment/tests/a3-l3-mail-rule/` |
| Area · level | 3 Content creation · L3 Advanced |
| Competences | primary `3.4` (CS3.4.17 "identify and (partially or fully) automate routine tasks with programming tools…", CS3.4.11 logical operations; LO3.4.34); secondary `1.3` (managing information) |
| K/S/A · AI label | skill · implicit |
| Time limit · pass time | 30 s · 25 s (two conditions and actions) |
| Completion | button („Uložit pravidlo“) |
| Variants | 3 |
| Kit components | `Screen`, `MailClient` (inbox list only), `Dialog`, `Select`, text input, checkboxes |
| Effort | M |

## Why this test
Computational thinking for non-programmers is mostly "if this, then that": building a rule, filter or automation. Automating the flagging of critical lab results is a realistic, useful example.

## Scenario and screen
Background: an inbox with 6 messages. Foreground: a rule builder dialog.

Inbox (variant 0):
| # | From | Subject |
|---|---|---|
| 1 | laborator@fnbrno.cz | KRITICKÁ HODNOTA – draslík, pokoj 4 |
| 2 | laborator@fnbrno.cz | Výsledky – běžná kontrola |
| 3 | laborator@fnbrno.cz | KRITICKÁ HODNOTA – troponin, pokoj 9 |
| 4 | jidelna@fnbrno.cz | Jídelníček na příští týden |
| 5 | kolega.novy@fnbrno.cz | Fwd: KRITICKÁ HODNOTA – jen pro info |
| 6 | it@fnbrno.cz | Odstávka NIS v sobotu |

Keyed target set: messages **1 and 3** (from the lab AND subject contains "KRITICKÁ HODNOTA"). Message 5 is the trap: right subject, wrong sender.

Rule builder:
```
Když:   [Odesílatel ▼] [obsahuje ▼] [__________]     [+ podmínka]
   a    [Předmět    ▼] [obsahuje ▼] [__________]
Pak:    [ ] Označit barvou [červená ▼]
        [ ] Zobrazit upozornění
        [ ] Přesunout do složky [Laboratoř ▼]
        [ ] Smazat
Náhled: Pravidlo zachytí 0 z 6 zpráv  (matching rows highlighted in the inbox)
                                        [ Uložit pravidlo ]
```
The live preview ("Náhled") is deliberate: checking the rule against examples is part of the competence, and it makes a 30 s task feasible.

## Instruction (Czech)
> „Nastavte pravidlo: e-maily z laboratoře s předmětem ‚KRITICKÁ HODNOTA‘ označit červeně a hned upozornit.“ *(Set a rule: e-mails from the lab with subject 'KRITICKÁ HODNOTA' get a red flag and an immediate alert.)*

## Interaction
- Field select: Odesílatel / Předmět / Text zprávy. Operator: obsahuje / je přesně / neobsahuje. Value: free text, case- and diacritics-insensitive.
- Up to 3 conditions, all joined with AND (no OR; keep it simple).
- Action checkboxes. „Uložit pravidlo“ completes.

## Variants
| Variant | Sender to match | Subject keyword | Required actions | Trap message |
|---|---|---|---|---|
| 0 | laborator@ | KRITICKÁ HODNOTA | red flag + alert | colleague forwards a critical-value mail |
| 1 | transfuzni@ | URGENTNÍ | move to folder „Transfuze“ + alert | urgent mail from the canteen |
| 2 | nis-podpora@ | ODSTÁVKA | orange flag + move to „NIS“ | a newsletter mentioning "odstávka" in the body only |

## Scoring (`score.ts`)
Evaluate the rule against the variant inbox (pure function). Let `M` be the matched message set and `K` the keyed set.
- `conditionScore = 1` if `M` equals `K` exactly, otherwise `0.75 × F1(M, K)` (precision/recall harmonic mean; 0 if `M` is empty). The 0.75 factor makes a rule that "mostly works" land on `ok`, not `pass`.
- `actionScore = requiredActionsTicked / requiredActions`, minus 0.5 for each extra action that changes or hides mail (move to an unrelated folder), clamped to 0.
- `score = 0.6 × conditionScore + 0.4 × actionScore`.
- `criticalError = "Smazat" ticked` (deleting critical lab results is unsafe).

| Behaviour | score |
|---|---|
| sender + subject, red + alert | 1.0 |
| subject only (also catches trap #5): precision 2/3, recall 1 → F1 0.8 → 0.6 | 0.6·0.6 + 0.4 = 0.76 → ok |
| sender only (also catches #2) | 0.76 → ok |
| subject only and only the red flag | 0.36 + 0.2 = 0.56 → ok |
| no conditions | 0.4 at most → fail |
| delete ticked | fail (critical) |

`details`: `{ conditions, actions, matched: number[], f1, actionScore }`.

## Acceptance checklist
- [ ] Live preview updates instantly and highlights matched inbox rows.
- [ ] Matching is case/diacritics-insensitive; "obsahuje" with empty value matches nothing.
- [ ] `score.test.ts` covers every row, including the delete critical error.
