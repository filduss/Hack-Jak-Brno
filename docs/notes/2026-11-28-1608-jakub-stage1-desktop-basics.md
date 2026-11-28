# Stage 1: desktop-app basics instead of form widgets
**Who:** Jakub · **When:** 2026-11-28 16:08 · **Type:** decision

**Context:** Stage 1 repeated what the person had just done. Level 0 (`/check`) already drags a circle, and the workplace and position forms already use radio-style choices. Stage 1 then asked for a circle trace, a radio, checkboxes, a dropdown, typing a code and a scroll-drag.
**Options:** keep the form widgets (little new information); jump straight to the mock PC (too steep for people who have never used a computer); **big, simplified versions of what modern desktop apps and Windows really show** (chosen).
**Outcome:** seven Steps:
1. an icon toolbar with tooltips (hover);
2. a switch;
3. the "⋯" menu;
4. double-click to open a folder;
5. window buttons (close);
6. a search box (click to focus, type, Enter);
7. scroll a file list and drag a file into a folder.

The look is generic, with no product branding. Each Step has a keyboard way, and the drag also works by tapping the file, then the folder. Double-click accepts two clicks within 700 ms: more generous than the 500 ms system default, for older users. The search ignores case and diacritics (`stage1/match.ts`). `helpAfterMs` is now 12–20 s (it was a 1 s debug value).
**Dropped:**
- radio, checkbox, dropdown: the forms before Stage 1 already cover them;
- the circle trace: Level 0 already checks the mouse, and Step 1 covers hover;
- the right-click menu: too hard for a warm-up.
**Consequences:** Stage 1 is a bridge to the Stage 2 mock PC: the same patterns, with bigger targets. It is still not scored or stored.
**Pitch angle:** "the warm-up teaches the five things every hospital app expects you to know: icons, switches, the ⋯ menu, double-click, windows."
