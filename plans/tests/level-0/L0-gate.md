# L0-gate — Can the person operate a device at all?

| Field | Value |
|---|---|
| ID / folder | `L0-gate` → `web/src/assessment/tests/l0-gate/` |
| Area · level | 0 · L0 (pre-requisites, below DigComp Basic) |
| Competences | `[{ id: "0", refs: ["DigComp 3.0 §2.4.2"] }]` — grounded in DigComp's "pre-requisites of Basic level" and Austria's DigComp 2.3 AT "Area 0" |
| K/S/A · AI label | skill · none |
| Time limit · pass time | 30 s · n/a (the runner uses its own gate rule) |
| Completion | auto (after step 3) |
| Variants | 3 |
| Kit components | `DragDropProvider`, `Draggable`, `DropZone`, `TextInput`, `Highlight`, `HelpPointer` |
| Effort | S |

## Why this test
Some employees (e.g. long-serving staff who never used a computer at work) cannot yet tap, drag or type. Putting them through a dozen tasks would only humiliate them and produce noise. This gate catches them in under 30 seconds and routes them to personal onboarding. Shown **at the start of every run**, including retakes (team decision, `docs/notes/2026-11-27-2245-filip-level0-every-run.md`).

## Screen
No desktop chrome, no taskbar. Light background. Top centre: step indicator „Krok 1 ze 3“ (24 px). Under it the step's own big instruction (32 px, bold). The step content fills the rest. Everything ≥ 100 px.

```
┌──────────────────────────── 960 ────────────────────────────┐
│                        Krok 1 ze 3                           │ y 30
│           Klepněte na zelené tlačítko ZDE.                   │ y 80
│                                                              │
│                     ┌──────────────┐                         │
│                     │     ZDE      │  160×160 green          │ (variant position)
│                     └──────────────┘                         │
└──────────────────────────────────────────────────────────────┘ 600
```

## Instruction and help text (Czech)
- `instruction`: „Tři jednoduché kroky na začátek.“ *(Three simple steps to begin.)*
- In-frame step instructions:
  1. „Klepněte na zelené tlačítko ZDE.“ *(Tap the green button that says ZDE.)*
  2. „Přesuňte kolečko do čtverce.“ *(Move the circle into the square.)*
  3. „Napište číslo {number} a stiskněte OK.“ *(Type the number … and press OK.)*
- `help`: „Stačí udělat, co říká velký nápis. Ukazujeme vám, kam klepnout.“ *(Just do what the big text says. We're showing you where to tap.)*

## Types (`score.ts`)
```ts
export interface VariantData {
  button: { x: number; y: number };          // top-left of the 160×160 button
  circle: { x: number; y: number };          // top-left of the 100×100 circle
  square: { x: number; y: number };          // top-left of the 180×180 square
  number: string;                            // 3 digits, e.g. "472"
}
export interface State {
  stepsDone: 0 | 1 | 2 | 3;
  stepTimesMs: number[];                     // time each step was completed, ms since mount
  wrongNumberAttempts: number;
  modality: "touch" | "mouse" | "keyboard" | null;   // from the first pointer/key event
}
export const initialState = (): State => ({ stepsDone: 0, stepTimesMs: [], wrongNumberAttempts: 0, modality: null });
```

## Variant data (`variants.ts`)
```ts
export const VARIANTS: VariantData[] = [
  { button: { x: 400, y: 230 }, circle: { x: 180, y: 260 }, square: { x: 640, y: 220 }, number: "472" },
  { button: { x: 200, y: 260 }, circle: { x: 430, y: 160 }, square: { x: 390, y: 370 }, number: "815" },
  { button: { x: 600, y: 260 }, circle: { x: 680, y: 260 }, square: { x: 140, y: 220 }, number: "369" },
];
```

## Component (`Component.tsx`)
- Keep `t0 = useRef(performance.now())` for `stepTimesMs`.
- Detect modality once: `onPointerDownCapture` on the root → `e.pointerType === "touch" ? "touch" : "mouse"`; `onKeyDownCapture` → `"keyboard"`; only set if `state.modality === null`.
- `advance()` = `setState(s => ({ ...s, stepsDone: s.stepsDone + 1, stepTimesMs: [...s.stepTimesMs, now] }))`. After each advance show a big ✓ for 400 ms (local UI state) before the next step renders.
- **Step 1 (`stepsDone === 0`)**: `<button data-help-id="btn" className="absolute w-40 h-40 rounded-2xl bg-green-600 text-white text-3xl" style={{left, top}} onClick={advance}>ZDE</button>`.
- **Step 2 (`stepsDone === 1`)**: `<DragDropProvider onDrop={(item, zone) => item === "circle" && zone === "square" && advance()}>`; `<Draggable id="circle" data-help-id="circle">` rendering a 100 px circle (blue fill + thick border); `<DropZone id="square" data-help-id="square">` rendering a 180 px square with a thick dashed border and the text „SEM“ inside.
- **Step 3 (`stepsDone === 2`)**: show the number huge (64 px, letter-spaced) at the centre; below a `TextInput` (`inputMode="numeric"`, `autoFocus`, font 40 px, width 240) with `data-help-id="input"`, and a big „OK“ button (`data-help-id="ok"`). On OK/Enter: `if (typed.replace(/\s/g, "") === v.number) { advance(); complete(); } else { wrongNumberAttempts++; show „Zkuste to prosím znovu.“; clear input }`.
- `disabled` → ignore every handler.

## Help (when `helpActive`)
Depends on the current step:
- step 1: `<Highlight active label="Klepněte sem">` around the button;
- step 2: `<HelpPointer active fromHelpId="circle" toHelpId="square" label="Přetáhněte" />`;
- step 3: `<Highlight active label="Napište číslo">` around the input, then around OK once the input has 3 digits.
Never perform the action for the user.

## Scoring (`score.ts`)
```ts
export function score(s: State, _v: VariantData): TestReport {
  return {
    score: s.stepsDone / 3,
    details: { stepsDone: s.stepsDone, stepTimesMs: s.stepTimesMs, wrongNumberAttempts: s.wrongNumberAttempts, modality: s.modality },
  };
}
```
The runner, not `classifyOutcome`, decides the gate: `passed = rawScore === 1 && !timedOut`. Help does not block passing (the person *can* operate the device), but the runner then starts all areas at level 1.

## Unit tests (`score.test.ts`)
| stepsDone | expected score |
|---|---|
| 0 | 0 |
| 1 | 0.333… |
| 2 | 0.666… |
| 3 | 1 |
Also: details contain `modality` and `wrongNumberAttempts` unchanged.

## Definition (`definition.ts`)
```ts
export const definition: TestDefinition = {
  id: "L0-gate", area: 0, level: 0,
  competences: [{ id: "0", refs: ["DigComp 3.0 §2.4.2"] }],
  ksa: ["skill"], aiLabel: "none",
  title: "Level 0 gate: tap, drag, type",
  instruction: () => "Tři jednoduché kroky na začátek.",
  help: () => "Stačí udělat, co říká velký nápis. Ukazujeme vám, kam klepnout.",
  timeLimitMs: 30_000, completion: "auto", variantCount: 3, component: Component,
};
```

## Edge cases
- Taps elsewhere: ignored, no error message.
- Time runs out mid-drag: drop ignored.
- Touch: `touch-action: none` on the circle so the page does not scroll.

## Acceptance checklist
- [ ] All three steps work with mouse, touch (DevTools tablet emulation) and keyboard only (Tab + Enter, pick & place for step 2).
- [ ] Targets ≥ 100 px with a text cue, not colour only.
- [ ] Wrong number can be retried; correct number completes the test once.
- [ ] Doing nothing ends at 30 s with score 0; in the runner this shows the onboarding screen, not a score.
- [ ] Help: step-dependent highlight/pointer, bubble text shown; gate still passes with help, and the runner starts at level 1.
