# L0-gate — Can the person operate a device at all?

| Field | Value |
|---|---|
| ID / folder | `L0-gate` → `web/src/assessment/tests/l0-gate/` |
| Area · level | 0 · L0 (pre-requisites, below DigComp Basic) |
| Competences | none formally; grounded in DigComp 3.0 §2.4.2 "pre-requisites of Basic level" and Austria's DigComp 2.3 AT "Area 0". Tag as `[{ id: "0" }]` so aggregation can count it. |
| K/S/A · AI label | skill · none |
| Time limit · pass time | 30 s total · n/a (gate uses its own rule, see Scoring) |
| Completion | auto (after step 3, or when time runs out) |
| Variants | 3 (different number, shape positions) |
| Kit components | `Screen`, `DndProvider`/`Draggable`/`DropZone` |
| Effort | S |

## Why this test
Some employees (e.g. long-serving staff who never used a computer at work) cannot yet tap, drag or type. Putting them through 12 tasks would only humiliate them and produce noise. This gate catches them in under 30 seconds and routes them to personal onboarding. It is shown **only on the first attempt** and never again once passed.

## Scenario and screen
A calm, almost empty screen with one huge element per step and a step indicator "1 / 3". No desktop chrome, no taskbar. Font ≥ 28 px.

```
┌───────────────────────────────────────────┐
│                  1 / 3                    │
│                                           │
│              ┌───────────┐                │
│              │  ZELENÉ   │  (160×160 px)  │
│              └───────────┘                │
└───────────────────────────────────────────┘
```

## Instruction (Czech)
The runner shows a general line; each step shows its own big instruction inside the frame.
- Runner: „Tři jednoduché kroky na začátek.“ *(Three simple steps to begin.)*
- Step 1: „Klepněte na zelené tlačítko.“ *(Tap the green button.)* The button also has the text "ZDE" so colour is not the only cue.
- Step 2: „Přesuňte kolečko do čtverce.“ *(Move the circle into the square.)*
- Step 3: „Napište číslo 4 7 2 a stiskněte OK.“ *(Type the number 472 and press OK.)*

## Interaction
1. Tap/click the big button.
2. Drag the circle (100 px) into the square (180 px dashed outline). Alternative: tap the circle (it highlights), then tap the square. Keyboard: Tab to circle, Enter, Tab to square, Enter.
3. A large input with a numeric keyboard (`inputMode="numeric"`) and a big OK button. Enter also confirms. Accept the number with or without spaces.

After each completed step show a ✓ for 400 ms, then the next step.

## Variants
| Variant | Step 1 button position | Step 2 circle → square | Step 3 number |
|---|---|---|---|
| 0 | centre | left → right | 472 |
| 1 | left-centre | top → bottom | 815 |
| 2 | right-centre | right → left | 369 |

## Scoring (`score.ts`)
State: `{ stepsDone: 0..3, step3Attempts: number, stepTimesMs: number[], inputModality: "touch" | "mouse" | "keyboard" }`.
- `score = stepsDone / 3`.
- The gate result is **not** classified by `classifyOutcome`. The runner computes `gatePassed = stepsDone === 3 && !timedOut`.
- A wrong number in step 3 does not fail immediately: allow re-typing until the time limit.
- `details`: `{ stepsDone, stepTimesMs, step3Attempts, inputModality }`. The runner also reads total `durationMs` for the `SLOW_GATE_MS` start-level rule.

Expected: anyone able to use a device finishes in 8–15 s. Not finishing step 2 in 30 s → gate not passed.

## What the runner does with it
- Passed → continue to Area 1; if `durationMs > SLOW_GATE_MS` start all areas at level 1.
- Not passed → stop and show a warm screen: „Děkujeme. Domluvíme vám krátké osobní seznámení s počítačem s kolegou.“ *(Thank you. We'll arrange a short personal introduction to the computer with a colleague.)* No score, no "failed", no percentage.

## Edge cases
- The user taps somewhere else repeatedly: ignore, no error messages.
- Time runs out mid-drag: drop is ignored, step counted as not done.
- Touch devices: make sure the drag does not scroll the page (`touch-action: none` on the draggable).

## Acceptance checklist
- [ ] All three steps work with mouse, touch (tablet emulation) and keyboard only.
- [ ] Each step's target is ≥ 100 px and has a text cue, not only colour.
- [ ] Completing all steps calls `complete()` once; the sandbox shows `score: 1`.
- [ ] Doing nothing ends at 30 s with `score: 0`; the runner shows the onboarding screen, not a score.
- [ ] Wrong number can be corrected.
- [ ] `score.test.ts` covers 0/1/2/3 steps.
