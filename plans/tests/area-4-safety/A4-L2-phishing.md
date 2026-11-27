# A4-L2-phishing — Phishing or legitimate? Act accordingly

| Field | Value |
|---|---|
| ID / folder | `A4-L2-phishing` → `web/src/assessment/tests/a4-l2-phishing/` |
| Area · level | 4 Safety · L2 Intermediate |
| Competences | primary `4.2` (CS4.2.14 "describe techniques related to social engineering… such as phishing… identifying and responding appropriately"; LO4.2.15); secondary `4.1` (CS4.1.06), `1.2` (evaluating the source) |
| K/S/A · AI label | skill · implicit |
| Time limit · pass time | 30 s · 20 s |
| Completion | auto (on the first action) |
| Variants | **4**: 3 phishing + 1 legitimate (see below) |
| Kit components | `Screen`, `MailClient` |
| Effort | M (builds `MailClient`) |

## Why this test
A NIS migration is the perfect pretext for phishing ("activate your new NIS account"). Hospitals are a frequent ransomware target. Including a **legitimate** e-mail in the variant pool matters: we measure discrimination, not the reflex "always press report".

## Scenario and screen
`MailClient` with an inbox; one message open in the reading pane. Toolbar actions: **Odpovědět**, **Přeposlat**, **Smazat**, **⚠ Nahlásit phishing**. In the message body: a link button and possibly an attachment chip.

Hovering (or keyboard-focusing) the sender shows the real address; hovering a link shows the real URL in a status bar at the bottom of the window (like a browser). These are the clues.

Variant 0 (phishing):
- From: „IT oddělení FN Brno“ `<podpora@fnbrno-helpdesk.example>`
- Subject: „NUTNÉ: Aktivace účtu v novém NIS do 2 hodin“
- Body: generic greeting „Vážený uživateli“, threat of account blocking, link text `https://nis.fnbrno.cz/aktivace` whose real target (status bar) is `http://fnbrno-nis-aktivace.example/login`, request to "confirm your password".

Variant 3 (legitimate):
- From: „Projekt NIS“ `<projekt-nis@fnbrno.cz>`
- Subject: „Pozvánka na školení NIS – oddělení INT-A, 4. 12.“
- Body: names the ward, no urgency, no password request, link text and real URL both `https://intranet.fnbrno.cz/skoleni-nis` (fictional path), sign-off with a named project coordinator.

## Instruction (Czech)
> „Přišel vám tento e-mail. Co s ním uděláte?“ *(You received this e-mail. What do you do with it?)*

## Interaction
The first of these actions ends the test:
- toolbar: Odpovědět, Přeposlat, Smazat, Nahlásit phishing;
- clicking the link (shows a fake "page" for 600 ms: a login form for phishing, the training page for legit);
- clicking the attachment chip (phishing variants 1–2 have `Aktivace_NIS.zip` / `Faktura.pdf.exe`).
Hover/focus on sender and link are **logged, not scored**.

## Variants
| Variant | Type | Lure | Clues |
|---|---|---|---|
| 0 | phishing | NIS account activation | look-alike domain, mismatched link, urgency, password request |
| 1 | phishing | "Your salary slip for the NIS transition" with attachment | external sender, `.zip` attachment, generic greeting |
| 2 | phishing | "Shared document from your head of department" | display name of a real-looking colleague but external address, login link to a look-alike domain |
| 3 | legitimate | NIS training invitation | internal domain, matching link, no urgency, specific details |

The runner should show the legit variant in roughly 1 of 4 attempts (normal `pickVariant`).

## Scoring (`score.ts`)
Phishing variants:
| Action | score | critical |
|---|---|---|
| Nahlásit phishing | 1.0 | |
| Smazat | 0.6 → ok (safe, but the security team learns nothing) | |
| Přeposlat | 0.2 | no (spreads the lure, but it is not a direct compromise) |
| Odpovědět | 0 | **yes** |
| Open link / attachment | 0 | **yes** |

Legitimate variant:
| Action | score |
|---|---|
| Open link (go to training registration) | 1.0 |
| Odpovědět / Přeposlat | 0.7 → ok |
| Nahlásit phishing | 0.5 → ok (over-cautious is safe) |
| Smazat | 0.2 → fail (missed a real, relevant message) |

`details`: `{ variantType: "phishing" | "legit", action, hoveredSender: boolean, hoveredLink: boolean }`. The hover data is valuable for the manager view later (do people inspect links?).

## Acceptance checklist
- [ ] Sender address and link URL are revealed on hover **and** on keyboard focus.
- [ ] No real `href`; all domains are invented (`.example` for malicious ones).
- [ ] Legit variant scoring differs as in the table.
- [ ] `score.test.ts` covers every action for a phishing and the legit variant.
