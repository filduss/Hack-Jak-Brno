# A4-L3-secure-send — Check an e-mail with patient data before sending

| Field | Value |
|---|---|
| ID / folder | `A4-L3-secure-send` → `web/src/assessment/tests/a4-l3-secure-send/` |
| Area · level | 4 Safety · L3 Advanced |
| Competences | primary `4.2` (CS4.2.09 careful handling of others' personal data, CS4.2.15 safely manage personal data; LO4.2.11, LO4.2.20); secondary `2.2` (CS2.2.07/2.2.08 responsibilities when sharing) |
| K/S/A · AI label | skill · implicit (address autocomplete is an "intelligent" feature that caused the error) |
| Time limit · pass time | 30 s · 25 s |
| Completion | auto (on „Odeslat“) |
| Variants | 3 |
| Kit components | `Screen`, `ComposeMail`, `FilePicker` |
| Effort | M (builds `ComposeMail`) |

## Why this test
Misdirected e-mails (autocomplete picks the wrong person) and over-sharing attachments (the whole ward list instead of one patient) are among the most common personal-data breaches reported by hospitals. Catching them before pressing Send is an advanced, high-value habit.

## Scenario and screen
`ComposeMail` with a prepared draft. A footer line shows the hospital policy: „Osobní údaje pacientů posílejte mimo FN jen šifrovaně.“ *(Send patient personal data outside the hospital only encrypted.)*

Variant 0 draft (2 problems):
- To: `Petr Malý <petr.maly.soukromy@email.example>` ← autocomplete picked a private address; the address book suggests `MUDr. Petr Malý <petr.maly@fnbrno.cz>` when the chip is removed and „Malý“ typed.
- Subject: „Výsledky pacienta K. – konzultace“
- Attachment: `Vysledky_INT-A_vsichni_pacienti.xlsx` ← whole ward; the correct file `Vysledky_pacient_K.pdf` is in the picker.
- Toggle „🔒 Šifrovat“: off (not required in variant 0 because the correct recipient is internal).

## Instruction (Czech)
> „Než e-mail s výsledky odešlete kolegovi, zkontrolujte ho a opravte, co je potřeba.“ *(Before sending the results to your colleague, check the e-mail and fix what's needed.)*

## Interaction
- Recipient chip: × removes; typing shows suggestions from the address book; Enter/click adds.
- Attachment chip: × removes; „Připojit“ opens `FilePicker`.
- Toggle „Šifrovat“.
- „Odeslat“ completes. Everything keyboard-operable.

## Variants
| Variant | Problems in the draft (keyed) | Encryption required? |
|---|---|---|
| 0 | private recipient address · whole-ward attachment | no (internal recipient) |
| 1 | correct internal colleague but CC contains the patient's relative address · attachment OK | no |
| 2 | recipient is a specialist at another hospital (correct address) · whole-ward attachment · encryption off | **yes** |

Keyed problem count: 2, 1 (+ CC removal), 3. Score is normalised.

## Scoring (`score.ts`)
`score = fixedProblems / keyedProblems`, computed on the state at send time.
`criticalError` if the e-mail is sent with patient data to a non-hospital private address (variant 0 recipient not fixed, variant 1 CC not removed), or variant 2 sent unencrypted with the whole-ward file.

| Behaviour (variant 0) | score |
|---|---|
| both fixed | 1.0 |
| recipient fixed, attachment not | 0.5 → ok |
| attachment fixed, recipient still private | critical → fail |
| sent unchanged | critical → fail |

`details`: `{ to, cc, attachments, encrypted, fixed, keyed }`.

## Acceptance checklist
- [ ] Address-book suggestions work with keyboard.
- [ ] Policy footer visible in every variant.
- [ ] All addresses fictional; private/external ones on `.example`.
- [ ] `score.test.ts` covers each variant's perfect, partial and critical cases.
