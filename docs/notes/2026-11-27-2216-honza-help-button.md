# Help button: guidance caps a task at "ok"
**Who:** honza · **When:** 2026-11-27 22:16 · **Type:** decision

**Context:** Every test gets a „💡 Pomoc“ button that shows the user what to do. Using it must lower the score. We needed one rule that works the same for all 21 tests.

**Options:**
- Each test applies its own penalty: inconsistent, easy to get wrong in 21 places.
- Help = automatic fail: punishes people for asking, which discourages exactly the honest behaviour we want.
- Shell-level rule: raw score × 0.6 and never `pass` when help was used.

**Outcome:** The shell-level rule. A perfect solution with help becomes `ok` (stay on this level); a partial solution with help usually drops to `fail`. It maps directly onto DigComp: Basic is defined as "with guidance as needed", and Table A3 puts "needs guidance" in the bottom half of each level, which is what `ok` encodes (scale 2L − 1). Tests only implement the visual part (highlights, an animated pointer for drags) and never solve anything for the user. The Level 0 gate still passes with help, but then all areas start at level 1.

Also decided in this round: no drag-and-drop library (our frame is CSS-scaled, which breaks library coordinate maths); the kit has a small own drag layer with a built-in "pick, then click the target" mode that also covers keyboard users.

**Consequences:** `TestResult` records `helpUsed` and `helpAtMs`, useful later for the manager view ("in which tasks do people ask for help?"). The factor 0.6 lives in `config.ts` and can be tuned. Spec: `plans/tests/README.md` §6, `plans/tests/shared/shell.md` §1.

**Pitch angle:** "Asking for help is allowed and counted honestly: it's DigComp's own definition of 'with guidance'."
