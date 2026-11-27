# Assessment platform: flow, access codes, Level 0, UI style
**Who:** filip · **When:** 2026-11-27 21:55 · **Type:** decision

**Context:** We needed the platform the assessment runs in (not the tasks themselves): how people get in, how we screen out people who cannot use a computer at all, how results reach management without identifying anyone, and what the UI feels like for staff of every age.

**Options:**
- Login: hospital accounts / e-mail (identifies people, needs SSO) vs **admin-generated random access codes** (no identity in our DB, works on any device today).
- Level 0: 2–3 micro-actions as in assessment-designer P5 vs **one drag task** (move the circle to the marked spot), simplest possible signal.
- Level 0 failure trigger: fixed 20 s from screen load (punishes slow readers and interruptions) vs **20 s without any interaction** (tests "can operate a pointer at all", not speed).
- Style: playful / gamified (the brief welcomes gamification) vs **calm, minimal, Apple-like, no gamification**.

**Outcome:**
- Flow: code → Level 0 (until passed once) → workplace combobox → assessment (intro + one task per screen) → results (5 areas, plain Czech) → up to 3 courses. Admin at `/admin`: generates codes, sees aggregates only.
- Access codes are 6 characters from an alphabet without look-alikes (no 0/O, 1/I/L…). The code is the only identity; the DB never knows who holds it.
- Level 0 is one drag, with tap-circle-then-tap-spot and keyboard as alternatives (P13). Failure shows a warm "ask a colleague to show you, then come back with the same code" screen, no score. The person can retry on the next login.
- Assessment cap is **10 minutes** (Filip's call; challenge.md and P3 still say 5), enforced silently by the runner, no countdown.
- No gamification: Filip decided the audience needs calm and dignity more than points. A progress bar stays.
- Tasks are placeholders that let the tester pick "Zvládnuto / Nezvládnuto", so the whole pipeline (DB, scoring, results, courses, admin aggregates) is demonstrable before real tasks exist.

**Consequences:**
- Level 0 happens **before** the workplace is chosen, so Level 0 failures cannot be counted per workplace; admin shows one hospital-wide "Potřebují osobní úvod" number. If per-workplace counts matter, either ask the workplace first or tie code batches to workplaces.
- Open conflicts to settle as a team: 5 vs 10 minutes and "game-like" in challenge.md vs no gamification; role (nurse/doctor/admin) is not collected yet although recommendations should be role-aware (P11).
- Prototype admin auth is one shared password (`ADMIN_PASSWORD`); real use needs hospital SSO. Codes have no brute-force rate limit yet.
- Rules for everyone are now in CLAUDE.md ("Privacy and EU law", "UI principles").

**Pitch angle:** "A nurse who has never touched a mouse is not 'failed', she gets a colleague. Everyone else gets a 10-minute check and courses picked for them, and management sees where to send help, never who."
