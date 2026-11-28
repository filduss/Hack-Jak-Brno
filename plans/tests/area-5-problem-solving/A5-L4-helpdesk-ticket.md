# A5-L4-helpdesk-ticket — Report a technical problem to the IT helpdesk

| Field | Value |
|---|---|
| ID / folder | `A5-L4-helpdesk-ticket` → `web/src/assessment/tests/a5-l4-helpdesk-ticket/` (replaces `A5-L4-assistive-match`) |
| Area · level | 5 Problem solving · L4 Highly advanced |
| Competences | `5.1`: CS5.1.09, CS5.1.10, CS5.1.11, LO5.1.12; `4.2`: CS4.2.18 |
| K/S/A · AI label | skill · none |
| Completion · retry | auto on "Odeslat požadavek" · keep (the sent flag unlocks on retry) |
| Variants | 3, the same for every role: ward PC can't open the hospital system (certificate), office printer prints blank pages, locked account |

## Why
Every hospital depends on good problem reports. The highly advanced part is judgement: turning what you know about a colleague's problem into a report IT can act on. That means:
- the exact message;
- the device or account ID;
- when it started, or what was already tried;
- whether it works elsewhere.

Leave out noise (moods, unrelated remarks), never include a password or other people's personal data, and set the urgency by a stated rule.

## Screen
Desktop: the "Helpdesk IT – Nový požadavek" window.
- Left: 8 facts as checkboxes, in a mixed order.
- Right: the subject (filled in), the description that builds up from the ticked facts, Naléhavost as 3 radios (Vysoká / Běžná / Nízká, each with a one-line rule), and Odeslat požadavek.

Mobile: `CheckRow`s, urgency radio rows, Odeslat in the bottom bar.

## Scoring
- `(needed hits − 0.5 · extra) / 4`, clamped; halved when the urgency is wrong.
- Solved = exactly the 4 needed facts + the right urgency.
- A password or personal data in the ticket is not critical (nothing irreversible in the mock), but it is not solved, and the detailed results explain why.
