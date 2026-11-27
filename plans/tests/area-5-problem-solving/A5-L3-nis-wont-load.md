# A5-L3-nis-wont-load — Diagnose why the NIS won't load

| Field | Value |
|---|---|
| ID / folder | `A5-L3-nis-wont-load` → `web/src/assessment/tests/a5-l3-nis-wont-load/` |
| Area · level | 5 Problem solving · L3 Advanced |
| Competences | primary `5.1` (CS5.1.10 "use various solution-finding strategies to troubleshoot complex technical problems"; LO5.1.13) |
| K/S/A · AI label | skill · none |
| Time limit · pass time | 30 s · 25 s |
| Completion | auto (when the NIS loads, or when the user calls the helpdesk) |
| Variants | 3 (different root causes) |
| Kit components | `Screen` (taskbar clock, network icon with flyout), `BrowserWindow` (error page), `ChatApp` mini notification, `SettingsPanel` |
| Effort | M–L |

## Why this test
Advanced users don't just restart and hope: they compare clues (does anything else work? does it work for colleagues? what exactly does the error say?) and find the cause. On go-live day these people take pressure off the helpdesk.

## Scenario and screen
A browser shows the NIS address with an error page. Clues on screen:
- the error page text;
- the taskbar (clock, network icon; clicking the network icon opens a flyout with networks/airplane mode);
- a chat notification from a colleague: „U mě NIS normálně jede.“ *(NIS works fine for me.)*;
- a second browser tab "Intranet" the user can switch to.

Tools available (each takes 1 click and gives visible feedback):
| Tool | Effect |
|---|---|
| ⟳ Obnovit stránku | same error (unless the cause is fixed) |
| Restartovat prohlížeč | 1.5 s spinner, same error |
| Vymazat mezipaměť | "hotovo", same error |
| Network flyout | shows the current network and toggles |
| Clock → „Nastavení data a času“ | shows "Nastavit čas automaticky" toggle |
| 📞 Zavolat helpdesk | ends the test (strategy: escalation) |

## Instruction (Czech)
> „NIS se vám nenačte. Zjistěte proč a opravte to.“ *(The NIS won't load for you. Find out why and fix it.)*

## Variants
| Variant | Root cause | Clues | Fix |
|---|---|---|---|
| 0 | wrong system clock | error „Neplatný certifikát – datum“ (ERR_CERT_DATE_INVALID); taskbar shows `1. 1. 2020`; intranet tab shows the same certificate error | clock → enable "Nastavit čas automaticky" |
| 1 | airplane mode on | error „Nejste připojeni k internetu“; ✈ icon in the taskbar; intranet tab also offline | network flyout → airplane mode off |
| 2 | connected to the guest Wi-Fi | error „Stránka je dostupná jen ze sítě nemocnice“; network flyout shows `FN-HOST` connected, `FN-ZAMESTNANCI` available; intranet tab works (public part) | flyout → connect to `FN-ZAMESTNANCI` |

After the fix, ⟳ (or an automatic reload after 1 s) shows the NIS login screen → `complete()`.

## Scoring (`score.ts`)
| Result | score |
|---|---|
| fixed the root cause | 1.0 |
| called the helpdesk after checking at least one clue (opened flyout/clock/second tab) | 0.6 → ok (sensible escalation) |
| called the helpdesk without checking anything | 0.4 → fail |
| time-out without fix | 0 |

Useless actions (refresh, restart, cache) do not reduce the score; they cost time (→ ok instead of pass) and are logged.

`details`: `{ rootCause, fixed, actions: string[] (ordered), cluesChecked: string[] }`. The action sequence is a nice debugging/feedback artefact ("you restarted the browser 3×").

## Acceptance checklist
- [ ] Each variant's clues are visible without hovering.
- [ ] Fixing the cause and reloading shows the NIS login and completes.
- [ ] Helpdesk path completes with the right score depending on `cluesChecked`.
- [ ] `score.test.ts` covers fix, informed escalation, blind escalation, time-out.
