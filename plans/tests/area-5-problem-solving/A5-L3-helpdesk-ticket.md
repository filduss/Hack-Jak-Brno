# A5-L3-helpdesk-ticket — Report a technical problem to the IT helpdesk

| Field | Value |
|---|---|
| ID / folder | `A5-L3-helpdesk-ticket` → `web/src/assessment/tests/a5-l3-helpdesk-ticket/` (was `A5-L4-helpdesk-ticket`, moved down one level without the urgency choice) |
| Area · level | 5 Problem solving · L3 Advanced |
| Competences | `5.1`: CS5.1.09, CS5.1.10, CS5.1.11; `4.2`: CS4.2.18 |
| K/S/A · AI label | skill · none |
| Completion | auto on "Odeslat požadavek" · one try (judged once at Odeslat) |
| Variants | 3, the same for every role: ward PC can't open the hospital system (certificate), office printer prints blank pages, locked account |

## Why
Every hospital depends on good problem reports. The advanced part is helping others diagnose (DigComp A): turning what you know about a colleague's problem into a report IT can act on. That means:
- the exact message;
- the device or account ID;
- when it started, or what was already tried;
- whether it works elsewhere.

Leave out noise (moods, unrelated remarks), and never include a password or other people's personal data.

Choosing the urgency (Vysoká / Běžná / Nízká) was dropped when the test moved from L4 to L3 (team, 2026-11-28): selecting the right facts is the core skill, and it is enough for this level.

## Screen
Desktop: the "Helpdesk IT – Nový požadavek" window.
- Left: 8 facts as checkboxes, in a mixed order.
- Right: the subject (filled in), the description that builds up from the ticked facts, and Odeslat požadavek.

Mobile: `CheckRow`s, Odeslat in the bottom bar.

## Scoring
- `(needed hits − 0.5 · extra) / 4`, clamped.
- Solved = exactly the 4 needed facts.
- A password or personal data in the ticket is not critical (nothing irreversible in the mock), but it is not solved, and the detailed results explain why.
- No marked wrong buttons: a wrong fact is judged at Odeslat.
