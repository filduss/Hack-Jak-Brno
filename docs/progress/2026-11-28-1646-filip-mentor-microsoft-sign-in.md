# IT mentor sign-up with the Microsoft work account
**Who:** Filip · **When:** 2026-11-28 16:46 · **Area:** backend

**Done:**
- The mentor step of the questionnaire ("share" band) now offers "Přihlásit se účtem Microsoft" next to typing the name. It appears only when Entra is configured, and the consent box must be ticked first.
- `/mentor/login` → Microsoft (`openid profile email`) → `/mentor/callback`. The callback checks the `User`/`Admin` app role, then stores the name, work e-mail and workplace with `viaMicrosoft = true`, unlinked from results. It then signs the person out of Microsoft via `/mentor/done` and continues the questionnaire.
- Admin round tab and PDF show "Ověřeno účtem Microsoft".
- Also updated: `/privacy`, the consent text and `CONSENT_VERSION`, and the README steps for IT.

**Why this way:** `docs/notes/2026-11-28-1646-filip-mentor-microsoft-sign-in.md`. In short: sign-in happens only at the mentor step, never before the test, so results stay pseudonymous. A new `User` role keeps admin's "Assignment required" lock.

**Blockers / risks:**
- Not tried end-to-end against the test tenant yet.
- IT must add the redirect URIs `/mentor/callback` and `/mentor/done`, plus the `User` role.

**Next:**
1. Give the `demo@` test account the `User` role and add the two redirect URIs in the test tenant.
2. Try the whole round trip, including the sign-out.

**Pitch angle:** Verified mentors with one click on the hospital account, signed out again at once on shared PCs.
