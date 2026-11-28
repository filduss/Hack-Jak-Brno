# A5-L1-print-queue — Print when the print queue is stuck

| Field | Value |
|---|---|
| ID / folder | `A5-L1-print-queue` → `web/src/assessment/tests/a5-l1-print-queue/` (replaces `A5-L1-printer-offline`) |
| Area · level | 5 Problem solving · L1 Basic |
| Competences | `5.1`: CS5.1.02, CS5.1.03, LO5.1.04, LO5.1.05, LO5.1.06 |
| K/S/A · AI label | skill · none |
| Completion · retry | auto (only when printed) · keep |
| Variants | 3 clinical + 3 admin (`getVariant(variant, role)`) |

## Why
The goal is the real one: print. The ready printer is preselected (hand-test finding: choosing a printer is not problem solving). The obstacle is the commonest ward printing problem: someone else's older job is stuck with an error and blocks the queue. The basic skill is to follow what the queue shows and cancel that job (CS5.1.03, "follow instructions to solve common technical issues").

## Flow
1. The document is open. Print is reachable three ways: Soubor → Tisk…, the Tisk button, Ctrl+P. Uložit and Exportovat do PDF are harmless look-alikes.
2. The print dialog has the ready printer selected. Tisknout puts the job in the queue, where it waits.
3. A notice says "Dokument čeká ve frontě tisku" (Zobrazit frontu), and "Fronta tisku" appears in the taskbar.
4. In the queue, select the job in "Chyba – tisk zastaven", then Zrušit úlohu. Your job prints and the test completes.

Restarting the stuck job does not help. "Zrušit všechny dokumenty" cancels your job too, so you print again. Nothing is a wrong try; mistakes only cost time.

Mobile: ⋮ / printer icon → print sheet → notification "Tisk čeká ve frontě" → Fronta tisku screen → tap the job → Zrušit úlohu.

## Logic
`score.ts`: pure `step(state, action, variant)` reducer, `nextStep()` for the help pointer, `score` = 1 when printed.

## One-try grading (2026-11-28)
Superseded parts: time limit, pass time, help and retry no longer exist (`docs/notes/2026-11-28-2124-honza-one-try-no-points.md`). Restart the stuck job, Zrušit všechny dokumenty (cancels colleagues' prints, no longer a good path), cancelling your own job, PDF export, Uložit, Kopírovat and mobile Sdílet are marked wrong buttons. Find and zoom stay neutral.
