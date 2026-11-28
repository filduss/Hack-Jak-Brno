# A5-L4-printer-trouble — Find out why a document did not print, and fix it

| Field | Value |
|---|---|
| ID / folder | `A5-L4-printer-trouble` → `web/src/assessment/tests/a5-l4-printer-trouble/` (grew out of `A5-L1-print-queue`; replaces `A5-L4-helpdesk-ticket`, which moved to L3) |
| Area · level | 5 Problem solving · L4 Highly advanced |
| Competences | `5.1`: CS5.1.10, LO5.1.13 |
| K/S/A · AI label | skill · none |
| Completion | auto (only when printed on the ward printer) · one try |
| Variants | 3 clinical + 3 admin documents (`getVariant(variant, role)`); the cause depends on the variant number only |

## Why
The old L1 print queue showed a notice that pointed straight at the queue, and the stuck job was the only possible cause. At L4 the person troubleshoots a problem with several possible causes and no guidance on screen (CS5.1.10, "use various solution-finding strategies to troubleshoot complex technical problems"):

| Variant | Cause | Fix | Does not help |
|---|---|---|---|
| 0 `stuck` | someone else's job is stuck with an error and blocks the queue | cancel that job | restart it |
| 1 `paused` | the ward printer was paused | Pokračovat v tisku | cancel and print again |
| 2 `wrongPrinter` | the job went to another ward's printer, which is offline (the print dialog defaults to it) | print again and choose the ward printer | anything in the ward printer's queue |

The other ward's printer is offline in every variant, so printing there never helps.

## Screen
Desktop: the document window (NIS or office skin) with Tisk, Soubor → Tisk…, Ctrl+P. The taskbar has "Tiskárny" (with a count). It opens "Tiskárny a fronty tisku":
- left: the two printers with their state ("Připravena", "Pozastavena", "Chyba – úloha blokuje tisk", "Offline – nedostupná") and how many jobs wait;
- right: the selected printer's queue with Pozastavit / Pokračovat v tisku, Zrušit úlohu, Restartovat, Zrušit všechny.

The window sits below the document's toolbar, so Tisk stays reachable. The print dialog has a printer select that shows each printer's state.

Instruction: "Dokument „…“ se nevytiskl. Zjistěte proč a opravte to." Hint: "Má se vytisknout na tiskárně …".

Mobile: the document app with "Tiskárny" and a printer icon in the app bar → printer list → one printer's queue (Pokračovat / Pozastavit button, tap a job → Zrušit úlohu / Restartovat, Zrušit vše) → print sheet with a printer `SelectRow`.

## Logic
`score.ts`: pure `step(state, action, variant)` reducer, `score` = 1 when printed. Details record resumes and `leftoverOther`: my job still waiting on the other ward's printer after printing (it would print there later). That last one is shown as a tip in "Podrobně" and does not change the result.

Marked wrong buttons (`WRONG_ACTIONS` + `wrongActionOf`, each ends the test at once): restarting a live job, Zrušit všechny (cancels colleagues' prints too), cancelling your own job on the ward printer, pausing a ready printer, Tisknout with the other ward's offline printer chosen, Uložit, Kopírovat. Neutral: opening Tiskárny, switching printers, selecting jobs, printing again on the ward printer, cancelling your own job on the other ward's printer (good housekeeping), Najít, zoom.
