# Test layout: assignment bar on top, one task frame, help mouse on the left
**Who:** Jakub · **When:** 2026-11-28 14:33 · **Type:** decision

**Context:** The test felt clunky. The big top bar (logo, "Odejít"), the tinted task panel, the white card and the help row all took height, so the mock PC was small. We briefly built three layout mockups on `/assessment/mockups` (side panel / slim bar / assignment first); Jakub scrapped them in favour of the layout below.
**Options:** keep the card layout and shrink parts (little gain); a side panel (big frame, but the assignment moves away from the centre); **one frame under a top assignment bar** (chosen).
**Outcome:** `StageLayout` is the one layout for every Stage:
- Mouse logo top left and "Odejít" top right, in the same row as the assignment bar. The bar has a fixed height (two title lines), so the frame never changes size between tasks. On test screens the TopBar is gone; the role question and saving screens keep it.
- The task frame is the largest 960×600 (16:10) box that fits. NIS tasks show only the mock PC in it. Stage 1 Steps sit centred in the identical bordered box: same size and place for every task, and there is no extra card.
- The help bar is gone. After `helpAfterMs`, a mouse with a speech bubble appears under the logo ("Klikněte sem pro nápovědu", formal "vy" per CLAUDE.md). A click opens the hint and "Přeskočit krok" in the bubble. It sits in the left margin, so it doesn't cover the frame at 1920×1080 (it may on 5:4 screens).
- **Help counts as used only when opened** (`helpAtMs` = time of the click), and the in-frame highlights start then too. Before, it counted as soon as the bar appeared. This is fairer to people who solve the task without reading the hint.
- "Hotovo" sits beside the frame, bottom right. On wide screens 200 px stay free on both sides for help and "Hotovo"; this costs frame size only where the width is the limit.
**Consequences:** `TestFrame` no longer scales the frame itself; `StageLayout` passes the scale to it. The mockups folder is deleted.

**Update 14:50:** the mouse with the speech bubble is replaced by an orange bordered "Nápověda" button with a light-bulb icon (`attention` tokens, like the old help bar's bulb). The opened hint is orange too.

**Update 15:00:** the "Nápověda" button is visible from the start of each task, so help can be opened any time (it then counts as used). After `helpAfterMs` it expands to "Klikněte sem pro nápovědu" with a soft orange glow.
