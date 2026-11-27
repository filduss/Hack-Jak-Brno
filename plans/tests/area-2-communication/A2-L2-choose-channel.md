# A2-L2-choose-channel — Pick the right communication channel

| Field | Value |
|---|---|
| ID / folder | `A2-L2-choose-channel` → `web/src/assessment/tests/a2-l2-choose-channel/` |
| Area · level | 2 Communication · L2 Intermediate |
| Competences | primary `2.1` (CS2.1.08 "identify a suitable communication means for a given context"; LO2.1.15, LO2.1.19); secondary `2.5` (CS2.5.04/2.5.06 adapting communication to context) |
| K/S/A · AI label | skill · none |
| Time limit · pass time | 30 s · 20 s |
| Completion | auto (when all three situations are placed) |
| Variants | 3 |
| Kit components | `Screen`, `DndProvider`/`Draggable`/`DropZone` |
| Effort | S |

## Why this test
A new NIS adds new channels (in-system messages, notifications) next to phone, e-mail and team chat. Choosing the wrong one has real costs: an urgent issue sent by e-mail is read too late; a formal request in a chat gets lost.

## Scenario and screen
Three situation cards (left) and three channel targets (right), styled like app icons with labels. Each channel is used exactly once.

```
 Situations                          Channels
 ┌──────────────────────────┐        ┌────────┐
 │ Pacientovi na pokoji 12  │        │ 📞      │ Telefon
 │ se náhle zhoršil stav…   │        └────────┘
 └──────────────────────────┘        ┌────────┐
 ┌──────────────────────────┐        │ 💬      │ Týmový chat oddělení
 │ Připomenout všem zítřejší│        └────────┘
 │ školení…                 │        ┌────────┐
 └──────────────────────────┘        │ ✉️      │ E-mail
 ┌──────────────────────────┐        └────────┘
 │ Žádost na personální o   │
 │ potvrzení s přílohou…    │
 └──────────────────────────┘
```

## Instruction (Czech)
> „Jak to sdělíte? Přetáhněte každou situaci k nejvhodnějšímu kanálu.“ *(How will you communicate it? Drag each situation to the most suitable channel.)*

## Interaction
- Drag a card onto a channel; the card docks there. Dropping a second card on an occupied channel swaps them.
- Alternative: click a card, then click a channel. Keyboard via dnd-kit keyboard sensor.
- When all 3 are placed, wait 800 ms (allows a last correction), then `complete()`. Any change within that window restarts the 800 ms.

## Variants
| Variant | Urgent → Telefon | Broadcast → Týmový chat | Formal/with attachment → E-mail |
|---|---|---|---|
| 0 | patient on room 12 suddenly deteriorates, need a doctor now | remind everyone of tomorrow's training | ask HR for an employment certificate |
| 1 | lab calls in a critical value that the doctor must know immediately | tell the team the coffee machine is fixed / ward kitchen closed today | send the department head your signed holiday request |
| 2 | defibrillator in the corridor shows an error before the shift | share the updated parking info with the team | send an incident report to the quality department |

Card and channel order are shuffled per variant (seeded).

## Scoring (`score.ts`)
State: `{ placement: Record<SituationId, ChannelId | null> }`.
`score = correctPlacements / 3`.
`criticalError = urgent situation placed on E-mail` (the one choice that delays care).

| Behaviour | score | outcome |
|---|---|---|
| all correct, fast | 1.0 | pass |
| broadcast and formal swapped | 0.33 | fail |
| urgent → e-mail | — | fail (critical) |

`details`: `{ placement, correct: number }`.

## Edge cases
- Time-out with 2 of 3 placed: score from the placed ones (max 0.67 → ok).

## Acceptance checklist
- [ ] Drag, click-click and keyboard placement all work; swapping works.
- [ ] Auto-complete fires once, 800 ms after the last change with all placed.
- [ ] Urgent → e-mail gives `fail` regardless of the other two.
- [ ] `score.test.ts` covers all correct, one swap, critical.
