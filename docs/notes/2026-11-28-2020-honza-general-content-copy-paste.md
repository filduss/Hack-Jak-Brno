# 3.2 real copy and paste, 1.3 and 1.4 with everyday content
**Who:** Honza · **When:** 2026-11-28 20:20 · **Type:** decision

Follows `2026-11-28-2006-honza-remake-five-tests.md`.

**Context:** Review of the remade tests. Medical terms (consultations, lab values) confuse the non-clinical half of the hospital and measure medical knowledge instead of digital skill. The copy and paste buttons in 3.2 gave the method away. The 1.4 ranking was not obvious enough, even to people who know the answer.

**Outcome:**

**A3-L2-insert-from-mail:**
- Content: everyday notices (Christmas get-together, training, car park closure), the same for every position group. The empty parts of the document are named plainly ("Kdy a kde", "Co s sebou"), so what to copy is obvious; the skill measured is the copy and paste itself.
- No Kopírovat / Vložit buttons on screen. On desktop: a right-click menu (new kit part `mock-os/context-menu.tsx`, also opened by the menu key or Shift+F10) or Ctrl+C / Ctrl+V. On the phone: tapping text shows the system-style bubble "Kopírovat", tapping an empty place shows "Vložit", as phones do.
- Help still explains both ways. Refs: `CS3.2.04` (basic editing and integration functions), `CS3.2.06`.

**A1-L3-check-ai-summary:** only the data changed. AI summaries now cover workplace tables (material use, course attendance, reported building faults). Same mechanics and scoring.

**A1-L4-source-triage:**
- Four sources, one each: a government office's page (Úřad), Wikipedie, an AI answer without sources, a social media post.
- Everyday topics: leave entitlement, flu vaccination, recognising phishing.
- Each card carries a plain type label. The order is strict and explained in help: who vouches for the information, and whether it cites sources.
- Same pairwise scoring (now 6 pairs); solved only in the exact order. The AI answer and the social post each contain a factual slip, so the reason they sit low is visible.

**Consequences:**
- The 3.2 situation label no longer depends on the role; the admin focus and round PDF special cases are removed.
- No stored data changes.

**Pitch angle:** "Everyone in the hospital, from a doctor to an accountant, gets the same plain situations. We measure the digital skill, not medical knowledge."
