# Round-based tests: late help, retry modes, critical actions, progress
**Who:** Honza · **When:** 2026-11-28 16:38 · **Type:** decision

Follows `2026-11-28-1618-honza-round-test-system.md`. The full implementation plan is `plans/round-tests/`.

**Context:** Writing the implementation plan exposed four details that the first decision did not settle.

**Options and outcome:**
- **Late help.**
  - Option 1, literal: points include the help cost, so 0 points ends the test. Opening help at 25 s would leave 4 s, and after 29 s it would end the test on the spot.
  - Option 2, hide the help button when it is too late.
  - **Option 3 (chosen by the team):** a fixed time limit of 39 s, which is when the time decay alone empties the points. Help lowers the points, possibly to 0 = failed, but never ends a test, so the person can still finish with the hint.
- **Two retry modes.**
  - `reset` is for one-action tests (move, send, pick a menu action): the test starts over about 1 s after a wrong try.
  - `keep` is for forms, ordering and multi-part tests: the person keeps their work and fixes it. Save-style tests unlock their "saved/sent" flag.
  - Why: restarting a half-filled form would punish a small slip; keeping a wrong one-shot action on screen would make no sense.
- **Critical errors only for irreversible actions.**
  - Kept: approving a stranger's login or sharing the code (A4-L4, now ends at once); clicking, replying to or opening an attachment of a phishing mail (A4-L2); sending patient data to a private address (A4-L3); saving a public link with external edit rights (A2-L4); saving a rule that deletes lab mail (A3-L3).
  - Dropped: an AI answer ranked first (A1-L4) and an urgent message sent by e-mail (A2-L2). These are reversible placements, so with retries they are simply "not solved yet".
- **Progress display.** It shows "Kolo n · úkol m" and 4 round segments, never how many tasks a round has. Round 2 having 3 tasks would reveal that 2 areas were failed, and points are hidden on purpose.
- **Transparency about time.** The round 1 intro says "U každého úkolu se počítá i čas", and the detailed results give the rule in seconds (25 s, 15 s with help, 39 s maximum). Points never appear. `/privacy` now says the duration decides the result, and `CONSENT_VERSION` is bumped.
- **Green ✓ confirmations become neutral.** With retries, a green "✓ Přesunuto" right before "this isn't the right folder" contradicts itself.

**Consequences:**
- `TestFrame` gets a pausable clock: it pauses while the tab is hidden and while the phone is in landscape.
- The submit action accepts 20 answers (it was 15).
- Seed data is round-shaped, with its own random stream so the admin demo picture stays the same.

**Pitch angle:** "A slip is not a failure: you can fix it, just like at work. Only truly risky clicks, like approving a stranger's login, end a task."
