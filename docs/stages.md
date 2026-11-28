
## Level 1 Design: "Warm-Up" Sequence (Stage 1)

*Replaced 2026-11-28 16:08: the form widgets (radio, checkbox, dropdown) and the circle trace are already covered by Level 0 and the workplace/position forms. See `docs/notes/2026-11-28-1608-jakub-stage1-desktop-basics.md`.*

Seven single-focus Steps with the everyday basics of modern desktop apps, drawn big and simple (code: `web/src/assessment/stages/stage1/steps.tsx`). Every mouse action also works by keyboard, and drags also work by tap:

1. **Icon toolbar + tooltip:** click "Tisk" among four icon-only buttons; hovering shows each name.
2. **Switch:** turn "Oznámení" on (the state is also written out).
3. **"⋯" menu:** open the overflow menu and pick "Sdílet".
4. **Double-click:** open the folder "Dokumenty" on a small desktop (a single click only selects it).
5. **Window buttons:** close the "Poznámky" window (minimise and maximise work too).
6. **Search box:** click into it (no autofocus), type "Kalkulačka", press Enter.
7. **Scroll + drag:** scroll a file list to "Zpráva.pdf" and drag it onto the folder "Dokumenty".
