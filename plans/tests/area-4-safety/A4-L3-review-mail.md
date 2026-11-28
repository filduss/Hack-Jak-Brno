# A4-L3-review-mail — Mark what must be fixed in a colleague's e-mail

| Field | Value |
|---|---|
| ID / folder | `A4-L3-review-mail` → `web/src/assessment/tests/a4-l3-review-mail/` (replaces `A4-L3-secure-send`) |
| Area · level | 4 Safety · L3 Advanced |
| Competences | `4.2`: CS4.2.09, CS4.2.18, LO4.2.11, LO4.2.23; `2.2`: CS2.2.08 |
| K/S/A · AI label | skill · implicit |
| Completion · retry | button (Hotovo) · keep; no critical error |
| Variants | 3; each has 2 problems among 6–7 parts and at least one part that looks risky but is fine |

## Why
Editing the draft let people "solve" it by deleting things (hand-test finding). Now the draft is read-only. The person marks each part that must not go out: a private address, a relative in copy, a birth number in the subject, another patient in the text, the whole-ward export, no encryption to an external hospital. Advanced = helping a colleague protect patient data (CS4.2.18).

## Scoring
As A1-L3: `(hits − 0.5 · false positives) / problems`, clamped. Solved = exactly the problem set. Each part carries a `why` sentence for the detailed results.
