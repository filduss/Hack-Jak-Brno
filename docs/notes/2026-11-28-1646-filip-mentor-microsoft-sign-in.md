# IT mentor sign-up by signing in with the Microsoft work account (Entra role `User`)
**Who:** Filip · **When:** 2026-11-28 16:46 · **Type:** decision

**Context:**
- People in the "share" band (strong results) are invited to become IT mentors (`docs/notes/2026-11-28-1050-honza-after-test-questionnaire.md`).
- Until now they typed their name and an optional contact by hand (`docs/notes/2026-11-28-1330-honza-mentor-contact-and-support-contacts.md`).
- The project team then had to check typos and work out who the person really is.
- Admin sign-in already uses Entra ID (`docs/notes/2026-11-28-1410-filip-entra-admin-sign-in.md`).

**Options:**
- **Typed only, as before.** Stores the least, but the name and contact are unverified.
- **Every participant signs in with Entra before the test.** This would tie each result to a named employee. It breaks the pseudonymous design (Art. 88, purpose limitation, "nobody sees your results under your name") and pushes us towards high-risk worker evaluation (AI Act Annex III.4). Rejected.
- **Sign in only at the mentor step, as an alternative to typing (chosen).** It happens after the test, only for the "share" band, and only after the separate mentor consent box is ticked. The stored row has no link to the participant, attempt or result, exactly like a typed sign-up.
- **Who may sign in, on the Entra side:**
  - Turn off "Assignment required": this removes one of the two locks on admin. Rejected.
  - A second app registration: two secrets to rotate. Rejected.
  - **A second app role `User` in the same registration, which IT assigns to an all-staff group (chosen).** Admin keeps both locks, and the role `Admin` counts too.

**Outcome:**
- **Flow.** Mentor step, then consent ticked, then "Přihlásit se účtem Microsoft", then `/mentor/login`. That route re-checks the session, the band and `souhlas=ano`, and only then sets a 10-minute flow cookie.
- **Sign-in.** Microsoft is asked for `openid profile email` and `prompt=login`.
- **Callback.** `/mentor/callback` checks state, nonce and PKCE, then the `User`/`Admin` role, then the session and band again. It stores `MentorVolunteer`:
  - round;
  - workplace of this run;
  - name (`name` claim);
  - work e-mail (`email`, else `preferred_username`, lower-cased, kept only if it is an e-mail);
  - `viaMicrosoft = true`.

  The same e-mail in the same round updates the existing row instead of adding a duplicate.
- **Sign-out.** The callback then redirects to the Microsoft sign-out (`end_session`, `id_token_hint`). Microsoft comes back to `/mentor/done`, which forwards to `/feedback?mentor=ulozeno`.
  - Reason: hospital PCs are shared, and the next person must not inherit the Microsoft session.
  - The questionnaire continues with the stars and shows a confirmation.
- **Failure or missing role.** The person is sent back to the mentor step with a hint to type the name instead.
- **New stored field: `MentorVolunteer.viaMicrosoft`.**
  - Purpose: the project team knows the name and e-mail are the real account's, not typed.
  - Retention: the same as the mentor row.
- **Not kept:** the Entra object id (`oid`/`sub`), tenant, roles and the token. Nothing from the token is logged.
- **Admin.** The mentor list on the round page (after the round ends, as before) and the PDF show "Ověřeno účtem Microsoft" next to the workplace.
- **Privacy.** `/privacy` (mentor section, cookies, data map) and the mentor consent text are updated, and `CONSENT_VERSION` is now `2026-11-28.3`.
- **Without the `ENTRA_*` variables** (the jury demo on Vercel), the button is hidden and only the typed sign-up shows.

**Consequences:**
- **Hospital IT must:**
  - create the app role `User` and assign it to an all-staff group (a group assignment needs Entra ID P1);
  - add the redirect URIs `/mentor/callback` and `/mentor/done`;
  - grant admin consent for `openid profile email`.

  Steps: `web/README.md` → Sign-in with Microsoft Entra ID.
- **Production DB.** `prisma db push` on the next deploy adds the column (it has a default, so no data is lost).
- **Verified so far:** locally, the routes refuse without a session or consent, the authorize URL carries `openid profile email`, a forged or cookieless callback ends on "nedokončeno", the dedupe works, and the admin page and PDF show the mark.
- **Not yet verified:** the full round trip and the sign-out against the test tenant. Filip should try it with the `demo@…` account after assigning it the `User` role.
- **Still open:** how a mentor withdraws (the same as before, "u projektového týmu"). Should a verified mentor also appear on the `/admin` overview (across rounds), not only in the round tab?

**Pitch angle:** "Strong colleagues become mentors with one click on their hospital Microsoft account. We take just their name and work e-mail, keep them apart from their test results, and sign them out again straight away, because hospital computers are shared."
