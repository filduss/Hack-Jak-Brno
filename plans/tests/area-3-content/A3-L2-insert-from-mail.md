# A3-L2-insert-from-mail — Put the right parts of an e-mail into a document

| Field | Value |
|---|---|
| ID / folder | `A3-L2-insert-from-mail` → `web/src/assessment/tests/a3-l2-insert-from-mail/` (replaces `A3-L2-structured-handover`) |
| Area · level | 3 Content creation · L2 Intermediate |
| Competences | `3.2`: CS3.2.06, LO3.2.09, LO3.2.12; secondary `1.3` |
| K/S/A · AI label | skill · none |
| Completion · retry | auto when both empty parts are filled · keep |
| Variants | 3 clinical (consultation e-mail → discharge report) + 3 admin (e-mail → circular / guidelines) |

## Why
DigComp 3.2 is "to modify, refine and integrate new information and content into existing knowledge and resources". The SBAR form tested knowledge of SBAR, which nobody had. Moving the right paragraphs from an e-mail into the right sections of a report is the everyday version of 3.2. At Intermediate level you identify what fits the document's structure (LO3.2.09) and integrate it (LO3.2.12).

## Screen
Desktop: mail window on the left (5 paragraphs: greeting, 2 relevant ones, an unrelated note, signature; Kopírovat / Ctrl+C; a clipboard line). Document window on the right: filled sections plus 2 empty ones "[doplňte – klikněte sem]"; Vložit / Ctrl+V. Pasting into a filled slot replaces it.
Mobile: Segmented [E-mail | Dokument]; Kopírovat in the bottom bar; tap an empty part → Vložit.

## Logic
`score.ts`: `step()` with select / copy / focus / paste; score = correct slots / 2. The help pointer goes from the next relevant paragraph to its section.
