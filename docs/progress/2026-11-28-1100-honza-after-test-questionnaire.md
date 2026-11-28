# Short questionnaire after the test
**Who:** honza · **When:** 2026-11-28 11:00 · **Area:** frontend

**Done:** After the last task the app now opens `/feedback`, a few optional questions shown before the results.
- Which questions someone gets depends on a plain rule on their area levels:
  - *support*: "Jak se díváte na nový nemocniční systém?", then an offer of SPIS (link only);
  - *share*: "Chtěli byste pomáhat kolegům?", then an optional sign-up for the IT mentor group (name + workplace);
  - everyone: 1–5 stars and an optional comment.
- Every screen has a skip. Answers are sent once at the end, into the `Feedback` and `MentorVolunteer` tables.
  - Neither table links to the participant, the attempt or the results, and neither has a timestamp.
- The admin round tab shows, after the round ends:
  - the star breakdown and the change answers, each hidden below 5;
  - the comments;
  - the mentor list.
- `/privacy` and the CLAUDE.md data rule are updated.
- 15 new unit tests. A Playwright run through all three bands passed.

**Why this way:** see `docs/notes/2026-11-28-1050-honza-after-test-questionnaire.md`.
**Blockers / risks:**
- A free-text comment can still identify someone. Filip's privacy review should look at it.
- FN Brno still needs to give us their own SPIS contact and how someone withdraws a mentor sign-up.

**Next:** extend the questionnaire into the full readiness pulse for everyone (project involvement, readiness for the NIS).
**Pitch angle:** people who struggle get SPIS instead of a red mark. People who do well can become mentors. Nobody's answers can be traced back to their results.
