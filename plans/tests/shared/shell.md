> **Superseded (2026-11-28):** scoring, timing, help and flow are now defined in `plans/round-tests/`. The task specs below are still the source for scenario intent and DigComp mapping.

# Shell: TestFrame, AssessmentRunner, ResultsSummary, DevSandbox

All files are `"use client"` React components in `web/src/assessment/shell/`. Use Tailwind classes for styling. All visible text is Czech.

## 1. `TestFrame.tsx`

Hosts exactly one test. Owns: the timer, the help button and bubble, the Hotovo button, scaling, interaction counting and the conversion of the last `TestReport` into a `TestResult`.

### Props
```ts
interface TestFrameProps {
  definition: TestDefinition;
  variant: number;
  role: Role;
  onFinish: (result: TestResult) => void;
  header?: React.ReactNode;     // area name + progress dots, rendered by the runner
}
```
The runner mounts it with `key={uniqueRunId}` so every test starts with fresh state.

### Internal state and refs
```ts
const startedAtIso = useRef(new Date().toISOString());
const t0 = useRef(performance.now());
const lastReport = useRef<TestReport>({ score: 0, details: {} });
const finished = useRef(false);
const interactions = useRef(0);
const [disabled, setDisabled] = useState(false);
const [helpActive, setHelpActive] = useState(false);
const helpAtMs = useRef<number | null>(null);
```

### Behaviour
1. **Timer:** `useEffect` → `setTimeout(() => finish(true), definition.timeLimitMs)`; clear on unmount.
2. **`report(r)`** (stable via `useCallback`): if `finished.current` return; else `lastReport.current = r`.
3. **`complete()`** (stable): `finish(false)`.
4. **`finish(timedOut)`**:
   ```ts
   if (finished.current) return;
   finished.current = true;
   setDisabled(true);
   const durationMs = Math.round(performance.now() - t0.current);
   const r = lastReport.current;
   const helpUsed = helpAtMs.current !== null;
   const rawScore = clamp01(r.score);
   const score = effectiveScore(rawScore, helpUsed);
   const outcome = classifyOutcome({
     score, criticalError: !!r.criticalError, durationMs, timedOut,
     passTimeMs: definition.passTimeMs ?? DEFAULT_PASS_TIME_MS, helpUsed,
   });
   const result: TestResult = { testId: definition.id, area: definition.area, level: definition.level,
     competences: definition.competences, variant, role, rawScore, score,
     criticalError: !!r.criticalError, outcome, durationMs, timedOut, helpUsed,
     helpAtMs: helpAtMs.current, interactionCount: interactions.current,
     startedAt: startedAtIso.current, details: r.details };
   // let the test's own end animation show briefly
   setTimeout(() => onFinish(result), timedOut ? 800 : 400);
   ```
   On time-out show an overlay over the frame for those 800 ms: „Čas vypršel, jdeme dál.“ *(Time's up, moving on.)*
5. **Interaction counting:** the frame's outer div gets `onPointerDownCapture` and `onKeyDownCapture` that increment `interactions.current` (ignore events when `disabled`).
6. **Help:**
   - Button `💡 Pomoc` (`aria-describedby` → the penalty note) to the right of the instruction. Under it, always visible, small grey text: „Nápověda sníží hodnocení této úlohy.“
   - onClick: if `disabled || helpActive` return; `helpAtMs.current = Math.round(performance.now() - t0.current)`; `setHelpActive(true)`.
   - When active: button disabled with label `💡 Nápověda zobrazena`; a bubble (`role="status"`, light yellow background **plus** a 💡 icon and a border, so not colour-only) under the instruction showing `definition.help(variant, role)`.
   - Pass `helpActive` to the test component.
7. **Hotovo:** if `definition.completion === "button"`, render `[Hotovo]` under the frame, calling `complete()`; disabled when `disabled`.
8. **Scaling:** the outer wrapper measures its width with a `ResizeObserver`; `scale = Math.min(1.25, width / FRAME_WIDTH)`. Render:
   ```tsx
   <div ref={wrapperRef} style={{ height: FRAME_HEIGHT * scale }} className="relative w-full">
     <FrameScaleContext.Provider value={{ scale, frameRef }}>
       <div ref={frameRef} data-test-frame
            style={{ width: FRAME_WIDTH, height: FRAME_HEIGHT, transform: `scale(${scale})`, transformOrigin: "top left" }}
            className="absolute left-0 top-0 overflow-hidden rounded-lg border bg-white select-none">
         <Test ... />
       </div>
     </FrameScaleContext.Provider>
   </div>
   ```
   `FrameScaleContext` is exported from `mock-os/frame-context.ts` (kit uses it for the drag ghost and help pointer).
9. **Instruction:** `definition.instruction(variant, role)` in a large (20 px) heading above the frame.
10. **Focus:** after mount, focus the frame (`tabIndex={-1}`) so keyboard users start inside it.

### Acceptance
- [ ] A dummy test that reports 1 and completes in 2 s → `pass`; completes after 25 s → `ok`; never completes → time-out `ok`/`fail` from last report.
- [ ] Help pressed → bubble + `helpActive`, result has `helpUsed: true`, outcome never `pass`.
- [ ] `report()`/`complete()` after finish are ignored; `onFinish` is called exactly once (also under React Strict Mode double effects: guard with `finished` ref and clear timers on unmount).

## 2. `AssessmentRunner.tsx`

The mother component. A small state machine.

### Props
```ts
interface RunnerProps {
  role?: Role;                 // if missing, ask on the intro screen
  skipGate?: boolean;          // Level 0 already ran on /check (real flow): start with area 1
  showResults?: boolean;       // false: show "saving" at the end; the caller shows /results
  onDone?: (summary: AssessmentSummary) => void;  // later: persist via a server action
}
```

### Phases
```ts
type Phase =
  | { kind: "intro" }                         // role picker (4 big buttons) + "Začít"
  | { kind: "gate" }                          // L0-gate in TestFrame
  | { kind: "onboarding" }                    // gate not passed: warm message, END
  | { kind: "test"; area: AreaId; level: Level; testId: string; variant: number; runId: string }
  | { kind: "transition" }                    // 600 ms "Další úkol…"
  | { kind: "results"; summary: AssessmentSummary };
```

### Data kept in state
- `role`, `attemptSeed` (random 32-bit number created once per attempt, `crypto.getRandomValues`), `startedAt` (performance.now at first test),
- `results: TestResult[]`, `historyByArea: Record<AreaId, StepResult[]>`, `usedVariants: Record<testId, Set<number>>`,
- `budgetCutAreas: Set<AreaId>`, `startLevel: Level`, `gate` info.

### Flow
1. **intro** → user picks a role (Sestra / Lékař·ka / Administrativa / Jiné) and clicks „Začít“.
2. Always start with the **gate** (every run, including retakes; no "passed" flag in `localStorage`, computers are shared). See `docs/notes/2026-11-27-2245-filip-level0-every-run.md`.
3. **gate** finished: `passed = result.rawScore === 1 && !result.timedOut`.
   - not passed → **onboarding** screen: „Děkujeme. Domluvíme vám krátké osobní seznámení s počítačem s kolegou.“ Show no score. Call `onDone` with a summary whose `areas` is empty and `gate.passed=false`.
   - passed → `startLevel = (result.durationMs > SLOW_GATE_MS || result.helpUsed) ? 1 : START_LEVEL`.
4. Start area 1 at `startLevel`.
5. **test** phase: find the test with `ALL_TESTS.find(t => t.area === area && t.level === level)`; variant = `pickVariant(id, variantCount, usedVariants[id], attemptSeed)`; render `TestFrame` with `key={runId}`.
6. `onFinish(result)`:
   - append to `results` and `historyByArea[area]`; add variant to `usedVariants`;
   - `elapsed = performance.now() - startedAt`;
   - `maxTests = elapsed > SOFT_BUDGET_MS ? 1 : MAX_TESTS_PER_AREA` (if this area had to stop because of the budget, add it to `budgetCutAreas`);
   - if `shouldStopArea(history, maxTests)` → next area at `startLevel` (or results after area 5);
   - else → same area at `nextLevel(level, result.outcome)`.
   - Always pass through **transition** (600 ms, text „Další úkol…“, no right/wrong).
7. **results:** compute `estimateArea(area, history, budgetCutAreas.has(area))` for each area, `summarise(...)`, call `onDone`, render `ResultsSummary`.

Header during tests: area name (Czech, below) and progress dots for the 5 areas (filled = done, ring = current).

| Area | Czech name |
|---|---|
| 1 | Informace a data |
| 2 | Komunikace a spolupráce |
| 3 | Tvorba obsahu |
| 4 | Bezpečnost |
| 5 | Řešení problémů |

### Acceptance
- [ ] With a dummy test registered in all 20 cells and a "dev outcome" switch in the dummy (pass/ok/fail buttons), the area sequences match the staircase tests in `engine.md` §6.
- [ ] A run where every test times out ends at the results screen with all areas level 0.
- [ ] Reloading the page starts a new attempt (no persistence yet).

## 3. `ResultsSummary.tsx`

Props: `summary: AssessmentSummary`.
- One row per area: Czech area name, a 4-segment bar (Základní / Středně pokročilá / Pokročilá / Vysoce pokročilá) filled up to `level`, half-filled last segment when `scale8` is odd (bottom half), and the text level name. `level 0` → „Zatím pod základní úrovní“ (*not yet at basic level*), never "failed".
- `confidence: "low"` → small note „Orientační výsledek“ (*indicative result*).
- `basicDigitalSkills` → a line „Máte základní digitální dovednosti ve všech oblastech.“ when true; otherwise nothing negative.
- A collapsible „Jak se vám dařilo“ list with one line per test: the test's Czech instruction (`definition.instruction(variant, role)`) followed by ✔ (pass), ≈ (ok) or ✘ (fail), plus „s nápovědou“ when help was used.
- No recommendations yet (later work).

## 4. `DevSandbox.tsx` and `/assessment/dev`

`web/src/app/assessment/dev/page.tsx` is a server component that renders `<DevSandbox />` (client). Do not read `searchParams` in the page (Next 16 would require Suspense); all selection state lives in the client component.

DevSandbox:
- Visible only if `process.env.NODE_ENV !== "production"`; otherwise render „Not available“.
- Controls: test select (from `ALL_TESTS`, label `id — title`), variant select (0..variantCount-1), role select, "Restart" (new `runId`), "Next variant".
- Renders the chosen test in a real `TestFrame` with a dummy header.
- After finish: pretty-printed `TestResult` JSON and a big outcome badge.
- A "Run full assessment" link to `/assessment?gate=1` (the assessment page passes `forceGate` when the query param is present — read it in a small client component with `useSearchParams` wrapped in `<Suspense>`, per Next 16 docs).

### Acceptance
- [ ] Every registered test can be run in every variant and role.
- [ ] The JSON shows `helpUsed`, `outcome`, `details`.
