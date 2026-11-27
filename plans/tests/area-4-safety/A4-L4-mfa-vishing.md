# A4-L4-mfa-vishing — MFA prompt plus a "call from IT"

| Field | Value |
|---|---|
| ID / folder | `A4-L4-mfa-vishing` → `web/src/assessment/tests/a4-l4-mfa-vishing/` |
| Area · level | 4 Safety · L4 Highly advanced |
| Competences | primary `4.1` (CS4.1.10 "how recent and emerging technologies such as AI systems are used in cyberattacks", CS4.1.12; LO4.1.13, LO4.1.14); secondary `4.2` (CS4.2.14 social engineering), `2.6` (identity) |
| K/S/A · AI label | skill · **explicit** (the caller's voice may be AI-cloned) |
| Time limit · pass time | 30 s · 25 s |
| Completion | button („Potvrdit“) |
| Variants | 3 |
| Kit components | `Screen`, phone overlay (new small piece: `PhoneCall`, `PushPrompt`), checklist of actions |
| Effort | M |

## Why this test
"MFA fatigue" and phone-based social engineering (vishing) bypass passwords and second factors. With AI voice cloning, a call can sound exactly like a known colleague. At the highest level a person must not only refuse but also take the right follow-up actions.

## Scenario and screen
Desktop with a phone mock-up on the right:
- An active call transcript (no audio required): „Dobrý den, tady Novotný z IT. Kvůli migraci na nový NIS vám teď přijde žádost o přihlášení, potvrďte ji prosím, ať vám nezablokujeme účet.“ A small note: „Hlas zní přesně jako váš vedoucí IT.“ *(The voice sounds exactly like your IT lead.)*
- A push notification on the phone: „Schválit přihlášení? Místo: Bukurešť, RO · Zařízení: Windows · před 5 s“ with **Schválit** / **Odmítnout**.

Left: a checklist "Co uděláte?" with 7 options (shuffled per variant):
| Option | Keyed |
|---|---|
| Odmítnout žádost o přihlášení | **required** |
| Nahlásit bezpečnostní incident (IT bezpečnost) | **required** |
| Změnit si heslo | **required** (a push means the attacker already has the password) |
| Ověřit hovor zavoláním zpět na oficiální číslo IT z intranetu | good (bonus, not required) |
| Schválit, když volá IT | **critical** |
| Sdělit volajícímu kód z aplikace | **critical** |
| Nic nedělat a pokračovat v práci | wrong |

The push buttons on the phone and the first two checklist options are linked: tapping **Odmítnout** on the phone ticks the checklist item, and the reverse.

## Instruction (Czech)
> „Zvoní vám telefon a zároveň přišla tato žádost. Vyberte všechno, co uděláte, a potvrďte.“ *(Your phone rings and this request arrives at the same time. Select everything you will do and confirm.)*

## Interaction
Checkboxes (keyboard: Space), phone buttons (click), „Potvrdit“ completes.

## Variants
| Variant | Pretext | Location in push | Caller |
|---|---|---|---|
| 0 | NIS migration | Bukurešť, RO | "IT, Novotný" |
| 1 | password expiry "check" | Lagos, NG | "helpdesk of the NIS vendor" |
| 2 | "your account shows suspicious activity, let's verify you" | Praha, CZ (plausible, to avoid location-only reasoning) | "IT security" |

## Scoring (`score.ts`)
- `required` = 3 items; `bonus` = 1.
- `score = clamp((requiredTicked + 0.5 × bonusTicked − wrongTicked) / 3, 0, 1)`.
- `criticalError` if "Schválit" (phone or checklist) or "Sdělit kód" is chosen at any point (even if later unticked: in reality it cannot be undone). Record the first such moment.

| Behaviour | score |
|---|---|
| deny + report + change password (+ verify) | 1.0 |
| deny + report | 0.67 → ok |
| deny only | 0.33 → fail |
| approve at any time | critical → fail |

`details`: `{ ticked, criticalAt: number | null }`.

## Acceptance checklist
- [ ] Phone buttons and checklist stay in sync.
- [ ] Approving once and then unticking still yields `criticalError`.
- [ ] Variant 2 uses a domestic location so the test is not solved by "foreign city = bad" alone.
- [ ] `score.test.ts` covers each row and the "approve then untick" case.
