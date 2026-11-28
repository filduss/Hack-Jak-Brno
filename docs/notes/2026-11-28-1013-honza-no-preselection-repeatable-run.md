# Nothing preselected: every run asks workplace and role again
**Who:** Honza · **When:** 2026-11-28 10:13 · **Type:** decision

**Context:** The first version of the role step ([note](2026-11-28-1009-honza-workplace-list-and-role-stored.md)) preselected the last role, and the workplace step already preselected the last workplace on a retake. The team wants the whole test repeatable from scratch.
**Options:**
- Keep preselection as a convenience: faster, but on shared hospital computers it shows the previous person's choice and nudges the next one to accept it.
- No preselection (chosen): workplace and role start empty on every run, including retakes and reloads of the intro.
**Outcome:** Removed the prefill from `/workplace` and from the intro. A retake runs Level 0 → workplace → role → tasks, each as a new `Attempt` with its own workplace and role; earlier attempts are untouched.
**Consequences:** Slightly more taps on a retake. Also fits the privacy baseline: nothing from a previous session is shown on screen. Checked in a browser with a participant who had a finished run: empty workplace field, no role selected, "Začít" disabled, and a second attempt row with its own role.
