# A2-L3-share-document — Share a document with one colleague only

| Field | Value |
|---|---|
| ID / folder | `A2-L3-share-document` → `web/src/assessment/tests/a2-l3-share-document/` |
| Area · level | 2 Communication · L3 Advanced |
| Competences | primary `2.2` (sharing through digital technologies); secondary `4.2` (protecting personal data and privacy) |
| K/S/A · AI label | skill · none |
| Completion | auto (on „Sdílet“ inside the share dialog) · one try, no marked wrong buttons |
| Variants | 3 everyday office documents (rota, meeting minutes, supply order), no patient data |
| Kit components | `Screen`, `Window`, `Dialog`, `PcButton`, `SuccessFlash`; local `ChoiceGroup` (large native radios); mobile `AppBar`, `Section`, `ListRow`, `BottomBar`, `PrimaryButton`, `Toast` |

## Why this test
Sharing a document from a cloud editor is now routine, and many tools default the share dialog to „Kdokoli s odkazem“. A link forwarded once is then open to anyone. Replaces A2-L3-meeting-settings, which asked for four settings at once (link, recording, AI note-taker, participants) and was too heavy for one step.

## Screen
Document window with a „Sdílet“ button top right. It opens the dialog „Sdílet dokument“:
- **Komu:** the one colleague (pre-filled, read-only).
- **Co může pozvaný dělat:** Může číst / Může číst a upravovat. Either answer is fine.
- **Kdo dokument otevře:** Jen pozvaní lidé / Kdokoli s odkazem. Starts on „Kdokoli s odkazem“.
- Zrušit (closes the dialog, nothing is shared; neutral, not a wrong button) · **Sdílet**.

Mobile: document screen with „Sdílet“ in the app bar → full share screen with the same choices, „Zpět“, and „Sdílet“ in the bottom bar.

## Instruction and hint (Czech)
- instruction: „Nasdílejte tento dokument jen {kolegyni Mgr. Evě Králové}. Nikdo jiný ho nemá otevřít.“
- hint: „Jestli bude dokument jen číst, nebo i upravovat, je na vás.“
- No help and no retry (one-try grading, `docs/notes/2026-11-28-2124-honza-one-try-no-points.md`).

## Score
1 = shared with „Jen pozvaní lidé“ (read or edit); anything else 0, judged once on Sdílet. `details: { shared, access, perm }`.
