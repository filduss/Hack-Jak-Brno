> **Superseded (2026-11-28):** scoring, timing, help and flow are now defined in `plans/round-tests/`. The task specs below are still the source for scenario intent and DigComp mapping.

# Assessment tests — implementation plan

This folder is the build plan for the Digital Ready assessment tests. It is written for an implementer (human or a smaller model) who did not take part in the design discussion. **Read this README fully, then the three files in `shared/`, then pick a test file.** Do not improvise interfaces: everything a test needs is specified in `shared/`.

| File | What it specifies |
|---|---|
| this README | the big picture, rules every test must follow, the catalogue |
| [`shared/engine.md`](shared/engine.md) | `types.ts`, `config.ts`, scoring, staircase, area estimate, variants, seeded random — with code and unit-test cases |
| [`shared/shell.md`](shared/shell.md) | `TestFrame` (timer, help button, scaling), `AssessmentRunner`, `ResultsSummary`, dev sandbox |
| [`shared/mock-os-kit.md`](shared/mock-os-kit.md) | the fake-PC UI kit (windows, mail, chat, drag & drop, help highlight) with props |
| [`_template.md`](_template.md) | template for new test files |
| `level-0/`, `area-N-*/` | one file per test |

Background: `docs/challenge.md` (what we build), `docs/reference/digcomp-3.0.md` (competences), `.claude/agents/assessment-designer.md` (design and privacy rules; consistent with this plan).

## 1. What we are building

An employee opens `/assessment`. The **runner** (the "mother component") shows one short task at a time inside a fixed **test frame** (a `div` that looks like a small PC screen). Each task is a React component that imitates a real PC situation: move a file, spot a phishing e-mail, fix a print error. When the task ends, the shell converts the component's score into a unified **outcome** (`pass` / `ok` / `fail`), and the runner picks the next task: one level up, the same level, or one level down. At the end the employee gets a level per DigComp area.

```
/assessment
┌──────────────────────────────────────────────────────────────┐
│  Oblast 4 · Bezpečnost                ● ● ○ ○ ○  (progress)  │  ← runner header
│  „Zamkněte počítač, než odejdete.“          [ 💡 Pomoc ]      │  ← instruction + help button (TestFrame)
│                          Nápověda sníží hodnocení této úlohy. │
│ ┌──────────────────────────────────────────────────────────┐ │
│ │                                                          │ │
│ │            <TestComponent /> renders here                │ │  ← test frame, 960×600 logical px
│ │                                                          │ │
│ └──────────────────────────────────────────────────────────┘ │
│                                            [ Hotovo ]         │  ← only if completion = "button"
└──────────────────────────────────────────────────────────────┘
```

## 2. Levels

| Our level | DigComp 3.0 level | 8-level scale (DigComp 2.2, Table A3) | Measured by |
|---|---|---|---|
| 0 | below DigComp: **pre-requisites** (§2.4.2) | — | Level 0 gate, every run (incl. retakes) |
| 1 | Basic | 1–2 | `A*-L1-*` tests |
| 2 | Intermediate | 3–4 | `A*-L2-*` tests |
| 3 | Advanced | 5–6 | `A*-L3-*` tests |
| 4 | Highly advanced | 7–8 | `A*-L4-*` tests |

Caveat to keep in mind and say honestly in the pitch: Highly advanced in DigComp includes leading and guiding others, which a 30-second task cannot show. Our L4 tasks measure the *complex/specialised problem* part only.

## 3. Does DigComp define a scoring system?

**No.** DigComp 3.0 defines competences, proficiency levels, competence statements and *intended* learning outcomes, and leaves measurement to adopters (Annex 2, A2.2 step 6; §2.5 "intended, not achieved"). Related EU instruments exist (the Digital Skills Indicator built on DigComp for Eurostat surveys, and the DigCompSAT self-assessment), but neither is a task-based scoring scheme we can reuse.

So we define our own, anchored on DigComp in four ways:
1. Every test is tagged with DigComp competence IDs (`"4.2"`) and the statements / learning outcomes it implements (`CS4.2.14`, `LO4.2.15`).
2. Our levels 1–4 are the DigComp proficiency levels.
3. The pass/ok distinction maps onto the top/bottom half of each level in DigComp's own 8-level table (Table A3). See `shared/engine.md` §5.
4. **Help = guidance.** DigComp's Basic level is defined as "with guidance as needed", and Table A3 says the bottom of each level needs more guidance than the top. Using the help button therefore caps a test at `ok` (bottom half of the level), never `pass`. See §6.

The summary flag "basic digital skills" mirrors the Digital Skills Indicator logic: at least Basic in **all five** areas. (Verify the exact DSI rule before claiming it on stage.)

## 4. Code layout

All of this is client-side React inside the existing Next.js app in `web/`. Read `web/AGENTS.md` and `web/README.md` first (Next 16 has breaking changes; check `web/node_modules/next/dist/docs/` before using an API from memory). Test components, the kit, the frame and the runner are `"use client"` components.

```
web/src/assessment/
  types.ts                    # shared types            (shared/engine.md §1)
  config.ts                   # all thresholds           (shared/engine.md §2)
  engine/
    random.ts                 # mulberry32, hashString, seededShuffle   (§3)
    outcome.ts                # effectiveScore(), classifyOutcome()     (§4)
    estimate.ts               # estimateArea(), summarise()             (§5)
    staircase.ts              # nextLevel(), shouldStopArea()           (§6)
    variants.ts               # pickVariant()                           (§7)
    *.test.ts                 # vitest unit tests, required
  shell/
    TestFrame.tsx             # hosts ONE test (shared/shell.md §1)
    AssessmentRunner.tsx      # the mother component (§2)
    ResultsSummary.tsx        # results screen (§3)
    DevSandbox.tsx            # dev sandbox (§4)
  mock-os/                    # fake-PC kit (shared/mock-os-kit.md)
  mock-data/                  # fictional names, files, e-mails
  tests/
    registry.ts               # export const ALL_TESTS: TestDefinition[]
    l0-gate/                  # one folder per test, see §9
    a1-l1-move-file/
    ...
web/src/app/assessment/page.tsx       # renders <AssessmentRunner />
web/src/app/assessment/dev/page.tsx   # renders <DevSandbox />
```

Dependencies: add only `vitest` (dev) with an `npm run test` script. **No drag-and-drop library** (our frame is CSS-scaled, which breaks library coordinate maths; the kit's own drag layer is specified in `shared/mock-os-kit.md`). **No chart library** (A3-L4 uses a tiny SVG component). Icons are emoji or inline SVG.

## 5. The test interface (summary; full code in `shared/engine.md` §1)

```ts
export interface TestDefinition {
  id: string;                    // "A4-L2-phishing" (same as the plan file name)
  area: AreaId | 0;              // 0 only for the Level 0 gate
  level: Level | 0;
  competences: CompetenceRef[];  // first entry = primary competence
  ksa: Ksa[];
  aiLabel: "explicit" | "implicit" | "none";
  title: string;                 // English, for sandbox/admin
  instruction: (variant: number, role: Role) => string;   // Czech, shown above the frame
  help: (variant: number, role: Role) => string;          // Czech, shown in the help bubble
  timeLimitMs: number;           // ≤ 30_000
  passTimeMs?: number;           // default config.DEFAULT_PASS_TIME_MS (20 s)
  completion: "auto" | "button"; // "button": the frame shows [Hotovo] which calls complete()
  variantCount: number;          // ≥ 3 for L1–L4
  component: React.ComponentType<TestComponentProps>;
}

export interface TestComponentProps {
  variant: number;               // 0..variantCount-1
  role: Role;
  report: (r: TestReport) => void;  // call on EVERY state change that changes the score
  complete: () => void;          // call when the task is naturally finished
  disabled: boolean;             // true after finish/time-out: ignore input
  helpActive: boolean;           // true after the user pressed "Pomoc": show visual guidance
}

export interface TestReport {
  score: number;                 // 0..1 raw score from the test's pure score()
  criticalError?: boolean;       // safety-relevant mistake → always "fail"
  details: Record<string, unknown>;  // JSON-serialisable, no personal data
}
```

### Rules for test components

1. **The test never decides the outcome, never measures time and never applies the help penalty.** It only reports a raw `score` (and maybe `criticalError`). Time, timeout, help penalty and outcome belong to `TestFrame`.
2. **Report early, report often.** Call `report()` after every state change. On time-out the shell uses the last report. Call `report()` once on mount with the initial state so a test that the user never touches scores correctly.
3. **Scoring is a pure function.** `score.ts` exports `score(state: State, v: VariantData): TestReport` and is unit-tested. The component holds `State` and does `useEffect(() => report(score(state, v)), [state])`.
4. **No randomness inside the component.** Everything that varies comes from `variant`. Shuffles use `seededShuffle(items, hashString(testId + variant))`.
5. **Fits the frame.** Design for 960×600 logical pixels with absolute or fixed layouts; the frame scales.
6. **Accessible.** Every drag has a "pick, then click target" alternative (built into the kit's drag layer) which also works with Tab + Enter. Targets ≥ 44 px. Never rely on colour alone. No sound.
7. **Czech UI text, English code.** Visible strings live in `variants.ts` / `definition.ts`.
8. **Fictional data only.** Use `mock-data/`. No real people, no real `href` (use the kit's `SafeLink`).
9. **No visible countdown.** The time limit is enforced silently (stress slows down exactly the people we want to measure fairly).
10. **Implement help** exactly as the test file's *Help* section says (see §6).

## 6. The help button („💡 Pomoc“)

Every test (including Level 0) offers help. The button is rendered by `TestFrame`, not by the test.

**What the user sees.** A button „💡 Pomoc“ right of the instruction, with a small permanent line under it: „Nápověda sníží hodnocení této úlohy.“ *(Help lowers the rating of this task.)* Clicking it once:
1. opens a speech bubble under the instruction with the test's `help(variant, role)` text (one or two short Czech sentences telling exactly what to do);
2. sets `helpActive = true` on the test component, which then **visually shows the solution path**: pulsing outlines (`Highlight`) on the elements to use, and for drag tasks an animated hand (`HelpPointer`) moving from the item to the target;
3. disables the button (label „💡 Nápověda zobrazena“). Help cannot be turned off; it stays until the test ends.

**What it does to the score** (applied by the shell, see `shared/engine.md` §4):
- `effectiveScore = rawScore × HELP_SCORE_FACTOR` (0.6),
- and the outcome can never be `pass` when help was used.
So a perfect solution with help → 0.6 → `ok` (user stays on this level: "can do it with guidance"); a partial solution with help usually drops below 0.5 → `fail`. The result records `helpUsed` and `helpAtMs`.

**How tests implement it.** Each test file has a *Help* section with: the Czech help text, which elements get `<Highlight>`, and which `data-help-id` pairs `<HelpPointer>` animates between. Rules:
- Show the *path*, not a finished state: never auto-complete or auto-select anything for the user.
- Help must be visible without colour (outline is dashed + label badge) and must respect `prefers-reduced-motion` (kit handles it).
- For judgement tasks (phishing, AI summary) help reveals the clues to check; the penalty makes up for it.

## 7. Unified scoring (summary; code in `shared/engine.md`)

**One test → outcome**, in this order:
1. `criticalError` → **fail**
2. `effectiveScore < 0.5` → **fail**
3. `effectiveScore ≥ 0.8` and not timed out and no help and `durationMs ≤ passTimeMs` → **pass**
4. otherwise → **ok**

Meaning: **pass** = solved correctly and fluently on your own → try the next level. **ok** = solved, but partly, slowly or with help → stay. **fail** = not solved or unsafe → go down.

**Partial-credit patterns** every test file uses (rubric stated per test):
- single choice with graded alternatives: best 1.0, acceptable 0.5–0.7, wrong 0–0.3;
- find N items: `clamp((hits − 0.5 × falsePositives) / N)`;
- match/sort into slots: `correctSlots / totalSlots`;
- order: share of correctly ordered keyed pairs;
- settings: `correctSettings / keyedSettings`.

**Area estimate:** highest level solved (pass/ok) with no failed level below it; `scale8 = 2L` if that level was passed, `2L − 1` if only ok. Details in `shared/engine.md` §5.

## 8. Adaptive flow (summary; code in `shared/engine.md` §6 and `shared/shell.md` §2)

```
every run:           Level 0 gate ── not passed ──► "personal onboarding" screen, END (no score)
                          │ passed
                          ▼
for each area 1..5 (fixed order):
    level = START_LEVEL (2; or 1 if the gate was slow or needed help)
    repeat:
        run test (area, level) with an unused variant
        pass → level + 1 (max 4) · ok → same level · fail → level − 1 (min 1)
    until shouldStopArea(history)
results screen
```

Stop an area after 3 tests, or earlier when the level is **bracketed** (solved at L, failed at L+1), **stable** (two ok at the same level), at the **ceiling** (pass at 4) or the **floor** (fail at 1 twice, or fail at 2 then 1). Global soft budget: after 4.5 min, each remaining area gets one test and `confidence: "low"`.

Between tests the runner shows a neutral 600 ms "Další úkol…" without right/wrong feedback (it would bias the next answers). Feedback per test is shown on the results screen.

## 9. Per-test folder contents and conventions

```
web/src/assessment/tests/a4-l2-phishing/
  definition.ts      # export const definition: TestDefinition
  variants.ts        # export const VARIANTS: VariantData[] (+ getVariant(variant, role) if role skins exist)
  score.ts           # export type State; export function score(state: State, v: VariantData): TestReport
  score.test.ts      # vitest cases listed in the test's plan file
  Component.tsx      # "use client"; export default function Component(props: TestComponentProps)
```

Component skeleton every test follows:

```tsx
"use client";
import { useEffect, useMemo, useState } from "react";
import type { TestComponentProps } from "@/assessment/types";
import { VARIANTS } from "./variants";
import { score, type State, initialState } from "./score";

export default function Component({ variant, role, report, complete, disabled, helpActive }: TestComponentProps) {
  const v = VARIANTS[variant];                       // or getVariant(variant, role)
  const [state, setState] = useState<State>(() => initialState(v));
  useEffect(() => { report(score(state, v)); }, [state, v, report]);
  // ... handlers: if (disabled) return; setState(...); maybe complete();
  // ... JSX using kit components; pass helpActive into <Highlight active={helpActive}>
}
```

`score.ts` also exports `initialState(v)`. Register every definition in `tests/registry.ts`.

## 10. Implementation order

1. `engine/*` + unit tests (`shared/engine.md`). **Done when:** `npm run test` passes.
2. Kit basics: `Screen`, `Window`, drag layer, `Highlight`, `HelpPointer` (`shared/mock-os-kit.md`).
3. `TestFrame` + `DevSandbox` + a dummy test (`shared/shell.md`). **Done when:** the dummy can pass, ok, fail, time out and use help in the sandbox.
4. `AssessmentRunner` with the dummy registered for all 20 cells. **Done when:** a full run yields 5 area estimates and respects the stop rules.
5. Tests: `L0-gate`, then the five `L1` tests (first end-to-end slice for the demo), then `L2`, `L3`, `L4`. Build kit pieces when the first test needs them.
6. `ResultsSummary`.
7. Later, not in this plan: saving results via Prisma, recommendations, manager view.

A test is done when its acceptance checklist passes in the sandbox and its `score.test.ts` passes.

## 11. Test catalogue

| Area | L1 Basic | L2 Intermediate | L3 Advanced | L4 Highly advanced |
|---|---|---|---|---|
| — | [L0 gate](level-0/L0-gate.md) (prerequisites) | | | |
| 1 Information | [Move a file](area-1-information/A1-L1-move-file.md) · 1.3 | [Filter files by type](area-1-information/A1-L2-search-guideline.md) · 1.1 | [Check the AI summary](area-1-information/A1-L3-check-ai-summary.md) · 1.2 | [Rank sources for a decision](area-1-information/A1-L4-source-triage.md) · 1.2 |
| 2 Communication | [Send the file in chat](area-2-communication/A2-L1-send-file-chat.md) · 2.2 | [Pick the right channel](area-2-communication/A2-L2-choose-channel.md) · 2.1 | [Secure the case meeting](area-2-communication/A2-L3-meeting-settings.md) · 2.4 | [Set sharing permissions](area-2-communication/A2-L4-share-permissions.md) · 2.2 |
| 3 Content | [Bold the allergy](area-3-content/A3-L1-bold-allergy.md) · 3.2 | [Copy from e-mail into a document](area-3-content/A3-L2-insert-from-mail.md) · 3.2 | [Build a mail rule](area-3-content/A3-L3-mail-rule.md) · 3.4 | [Conditional formatting](area-3-content/A3-L4-conditional-format.md) · 3.2 |
| 4 Safety | [Lock the screen](area-4-safety/A4-L1-lock-screen.md) · 4.1 | [Phishing or not?](area-4-safety/A4-L2-phishing.md) · 4.2 | [Review a colleague's e-mail](area-4-safety/A4-L3-review-mail.md) · 4.2 | [MFA push + fake IT call](area-4-safety/A4-L4-mfa-vishing.md) · 4.1 |
| 5 Problem solving | [Black screen: power on](area-5-problem-solving/A5-L1-power-on.md) · 5.1 | [Adjust to a need](area-5-problem-solving/A5-L2-adjust-setting.md) · 5.2 | [Helpdesk ticket](area-5-problem-solving/A5-L3-helpdesk-ticket.md) · 5.1 | [Printer trouble](area-5-problem-solving/A5-L4-printer-trouble.md) · 5.1 |

**Primary competences covered:** 1.1, 1.2, 1.3, 2.1, 2.2, 2.4, 3.2, 3.4, 4.1, 4.2, 5.1, 5.2 (plus secondary 2.5, 2.6, 3.1, 4.3, 5.4 via tags). These are the ones most relevant for a NIS rollout.
**Not yet covered as primary:** 2.3, 2.5, 2.6, 3.1, 3.3, 4.3, 4.4, 5.3, 5.4. Backlog ideas for a later rotation pool (same `(area, level)` cells, picked at random by the runner):
- 1.3 L2 — rename files to the ward's naming convention.
- 2.5 L1 — pick the appropriate reply tone to a patient's relative.
- 2.6 L2 — a colleague asks to use your logged-in account "just for a minute".
- 3.3 L3 — choose which images may be used on a ward poster (licence labels, AI-generated image).
- 4.3 L2 — tame notification overload during a night shift.
- 5.3 L3 — mark which steps of a paper process should be digitised and which must stay human.
- 5.4 — compare a self-confidence question asked before the test with the measured levels (calibration); can be done by the runner without a separate test.

## 12. Definition of done (whole plan)

- [ ] All 21 tests registered; each passes its own checklist in the sandbox, including the help path.
- [ ] `npm run test` passes (engine + every `score.test.ts`).
- [ ] A full run as a strong user takes ≤ 5 min; a full run with only timeouts ends cleanly with all areas at level 0; a full run using help everywhere never produces a `pass`.
- [ ] No test shows a countdown, no real personal data appears anywhere, every drag has a click/keyboard alternative.
- [ ] `npm run lint`, `npx tsc --noEmit` and `npm run build` pass.
