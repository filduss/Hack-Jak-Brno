# Phases 2 and 5: the shell (TestFrame, layouts, retry)

> **Superseded in part 2026-11-28:** points, the time limit, help and retry are gone (one try, marked wrong buttons). See `docs/notes/2026-11-28-2124-honza-one-try-no-points.md`.

Part A (phase 2) makes `TestFrame` run the new rules on **desktop** and makes all 20 tests retry-ready.
Part B (phase 5, after the round runner and results are done) adds the **mobile layout**.

Files: `web/src/assessment/test-types.ts`, `shell/TestFrame.tsx`, `stages/StageLayout.tsx`, `tests/_shared.ts`, every `tests/*/definition.ts`, a few `tests/*/Component.tsx`, `shell/DevSandbox.tsx`; new `shell/texts.ts`, `shell/layout-mode.ts`, `stages/MobileStageLayout.tsx`.

---

## Part A: desktop (phase 2)

### 2.1 `test-types.ts`

```ts
export type Layout = "desktop" | "mobile";

export interface TestComponentProps {
  variant: number;
  role: Role;
  report: (r: TestReport) => void;
  complete: () => void;
  disabled: boolean;
  helpActive: boolean;
  /** 0 on the first try, +1 after every wrong try. Keep-mode tests unlock their "saved/sent" flag
   *  when it changes (useRetryUnlock in tests/_shared.ts); reset-mode tests are remounted instead. */
  attempt: number;
  layout: Layout;
}

/** Phone version of a test: same variants, state and score.ts; texts only where the wording differs. */
export interface MobileSpec {
  component: ComponentType<TestComponentProps>;
  instruction?: (variant: number, role: Role) => string;
  hint?: (variant: number, role: Role) => string;
  help?: (variant: number, role: Role) => string;
  retryText?: (variant: number, role: Role) => string;
}
```

In `TestDefinition`:
- **remove** `passTimeMs` (passing is points-based now). Remove it from the 12 definitions that set it (grep `passTimeMs`). Its two other users are fixed in phase 3/4 (`app/assessment/runner.tsx` `toDetailRecord`, `result-detail.ts`).
- **add**
  ```ts
  /** What a wrong try does: "reset" = the test starts over with fresh state (one-action tests);
   *  "keep" = the person keeps their work and fixes it (forms, ordering, several parts). */
  retry: "reset" | "keep";
  /** One calm sentence after a wrong try: what to check. Never "špatně"; does not give the answer away. */
  retryText: (variant: number, role: Role) => string;
  /** Required for every area test (A*-L*), checked by a unit test from phase 7 on. */
  mobile?: MobileSpec;
  ```
- keep `helpAfterMs` (when the "Nápověda" button starts to glow), `completion`, `instruction`, `hint`, `help`.

In `TestResult` (what a finished test produces):
- **remove** `score` (the old help-adjusted score).
- **add**
  ```ts
  points: number; // hidden 0..100 (engine/outcome.ts finalPoints). Never shown to the person.
  endReason: EndReason; // "solved" | "timeout" | "skipped" | "critical"
  wrongAttempts: number; // wrong tries before the end
  layout: Layout;
  ```
- `durationMs` now means **active** ms (clock), `helpAtMs` too.
- `outcome` is `"pass" | "fail"` in practice (type stays `Outcome`).

Import `EndReason` from `./engine/outcome` (type-only import to avoid a cycle: `import type`).

Run `npx tsc --noEmit` and fix every place that used `result.score` or `passTimeMs` (expected: `TestFrame.tsx`, `DevSandbox.tsx`, `AssessmentRunner.tsx`, `app/assessment/runner.tsx`, `result-detail.ts` + test). For `AssessmentRunner.tsx` (deleted in phase 3) a minimal compile fix is enough.

### 2.2 `shell/texts.ts` (new)

```ts
// The Czech texts of a test for one layout: mobile overrides fall back to the desktop texts.
import type { Layout, Role, TestDefinition } from "../test-types";

export function testTexts(def: TestDefinition, variant: number, role: Role, layout: Layout) {
  const m = layout === "mobile" ? def.mobile : undefined;
  return {
    instruction: (m?.instruction ?? def.instruction)(variant, role),
    hint: (m?.hint ?? def.hint)?.(variant, role),
    help: (m?.help ?? def.help)(variant, role),
    retryText: (m?.retryText ?? def.retryText)(variant, role),
  };
}
```

Unit test: mobile override used when present, desktop text otherwise, `hint` undefined stays undefined.

### 2.3 `TestFrame.tsx`: rewrite the logic (keep the file, props mostly the same)

New props:

```ts
interface TestFrameProps {
  definition: TestDefinition;
  variant: number;
  role: Role;
  layout?: Layout; // default "desktop"; phase 5 passes "mobile" on phones
  onFinish: (result: TestResult) => void;
  /** Progress shown in the corner. Rounds: { round, task }. Old callers: { step, total }. */
  progress?: ProgressInfo;
  /** Dev pages only: live state for the points panel. Never passed in the real flow. */
  onDevTick?: (t: { activeMs: number; points: number; helpUsed: boolean; wrongAttempts: number }) => void;
}
```

State and refs (replace the old `t0`/timer logic):

| name | kind | meaning |
|---|---|---|
| `clock` | ref `Clock` | `startClock(performance.now())` on mount (and again on Strict-Mode remount, like today's `t0`) |
| `finished` | ref bool | the test has ended (guard) |
| `evaluating` | ref bool | a try is being judged (60 ms window, see below) |
| `lastReport` | ref `TestReport` | latest report from the test |
| `helpAtMs` | ref `number \| null` | active ms when help was opened |
| `wrongAttempts` | ref number | wrong tries so far |
| `interactions` | ref number | as today |
| `attempt` | state number | passed to the test; key for reset mode |
| `retryNote` | state `{ text: string; n: number } \| null` | note after a wrong try (`n` re-announces it) |
| `retryLocked` | state bool | reset mode: test locked during `RETRY_PAUSE_MS` |
| `ended` | state `EndReason \| null` | shows the end feedback, locks the frame |
| `helpOffered`, `helpActive` | state bool | as today |

**Clock and time limit.** One `setInterval(250)` effect while not finished:
```ts
const ms = activeMs(clock.current, performance.now());
if (!helpOffered && ms >= definition.helpAfterMs) setHelpOffered(true);
if (isTimedOut(ms)) finish("timeout", TIME_LIMIT_MS);
onDevTick?.({ activeMs: ms, points: pointsAt(ms, helpAtMs.current !== null), helpUsed: helpAtMs.current !== null, wrongAttempts: wrongAttempts.current });
```
(This replaces the old `setTimeout(helpAfterMs)`; help timing now follows active time.)

**Pause when the tab is hidden.** Effect: on `visibilitychange`, `document.hidden ? pauseClock : resumeClock` (functions from `engine/clock.ts`, store the new object in the ref). Phase 5 adds the rotate overlay as a second pause source: keep a `pauseSources` counter or two booleans and pause while any is set.

**`finish(reason, atMs)`**
```ts
if (finished.current) return;
finished.current = true;
const helpUsed = helpAtMs.current !== null;
const points = finalPoints(reason, atMs, helpUsed);
const r = lastReport.current;
const result: TestResult = {
  testId, area, level, competences, variant, role, layout,
  rawScore: clamp01(r.score), points, endReason: reason, outcome: outcomeOf(reason, points),
  criticalError: !!r.criticalError, durationMs: Math.round(atMs), skipped: reason === "skipped",
  helpUsed, helpAtMs: helpAtMs.current, wrongAttempts: wrongAttempts.current,
  interactionCount: interactions.current, startedAt: startedAtIso.current, details: r.details,
};
if (reason === "skipped") return onFinishRef.current(result); // straight on, as today
setEnded(reason);
finishTimer.current = window.setTimeout(() => onFinishRef.current(result), RESULT_PAUSE_MS);
```

**`complete()`** (called by the test when the person submits: a drop, "Uložit", "Odeslat", or the shell's "Hotovo"):
```ts
if (finished.current || evaluating.current) return;
const at = activeMs(clock.current, performance.now());
evaluating.current = true;
// Tests call complete() in the same handler that changes their state, before their report()
// effect runs. Judge a tick later so the last report is the final one (as today).
window.setTimeout(() => {
  evaluating.current = false;
  if (finished.current) return;
  const verdict = judgeTry(lastReport.current);
  if (verdict === "solved") return finish("solved", at);
  if (verdict === "critical") return finish("critical", at);
  retry();
}, 60);
```

**`retry()`**
```ts
wrongAttempts.current += 1;
setRetryNote({ text: texts.retryText, n: wrongAttempts.current });
if (definition.retry === "reset") {
  setRetryLocked(true);
  retryTimer.current = window.setTimeout(() => {
    lastReport.current = { score: 0, details: {} };
    setAttempt((a) => a + 1); // new key → the test remounts with its initial state
    setRetryLocked(false);
  }, RETRY_PAUSE_MS);
} else {
  setAttempt((a) => a + 1); // keep: the test unlocks itself (useRetryUnlock)
}
```
Clear `retryTimer` and `finishTimer` on unmount. The clock keeps running during the retry pause (it is short; the rule stays simple).

**`openHelp()`**: as today (`helpAtMs = activeMs(...)`, `setHelpActive(true)`); only the first open counts.

**Render** (desktop):
```tsx
const texts = testTexts(definition, variant, role, layout);
const Test = definition.component;
<StageLayout
  progress={progress}
  title={texts.instruction}
  hint={texts.hint}
  note={retryNote ?? undefined}
  feedback={ended ? (ended === "solved" ? { text: "Hotovo", tone: "done" } : { text: "Pokračujeme dalším úkolem", tone: "neutral" }) : undefined}
  help={{ text: texts.help, offered: helpOffered, open: helpActive, onOpen: openHelp, onSkip: () => finish("skipped", activeMs(clock.current, performance.now())) }}
  locked={ended !== null}
  actions={definition.completion === "button" && <HotovoButton onClick={complete} disabled={ended !== null || retryLocked} />}
>
  {(scale) => (/* frame div exactly as today */
    <Test key={definition.retry === "reset" ? attempt : 0} attempt={attempt} layout={layout}
          variant={variant} role={role} report={report} complete={complete}
          disabled={ended !== null || retryLocked} helpActive={helpActive} />)}
</StageLayout>
```

Header comment of `TestFrame.tsx`: rewrite it to describe the new rules (points hidden, 39 s limit, retry modes, end reasons) and point to `plans/round-tests/`.

### 2.4 `StageLayout.tsx` (desktop) changes

1. **Progress** becomes generic. Replace `step`/`total` props with `progress: ProgressInfo`:
   ```ts
   export type ProgressInfo = { kind: "steps"; step: number; total: number } | { kind: "rounds"; round: number; task: number };
   ```
   - `steps` (Stage 1): exactly today's dots + `n / total`.
   - `rounds`: 4 segments, segments `< round` filled with `bg-line-strong`, the current one `bg-accent`; label `Kolo {round} · úkol {task}`; `aria-valuetext="Kolo {round} ze 4, úkol {task}"`. **Never** show how many tasks the round has (that would reveal earlier results).
   Update `Stage1.tsx` callers to `{ kind: "steps", step, total }`.
2. **Retry note.** New prop `note?: { text: string; n: number }`. In the hint/feedback slot, show (priority: feedback > note > hint):
   - `<p key={note.n} role="status" className="flex items-center justify-center gap-2 text-ink">` + a small "↻"-style SVG icon (aria-hidden) + text. Neutral ink colour, **not** red, not orange (orange means help).
   The slot keeps its fixed height (today's trick with `invisible`), so nothing moves.
3. **Feedback tone.** `feedback?: { text: string; tone: "done" | "neutral" }`. `done`: today's green `✓ {text}` and the frame border turns `border-ok`. `neutral`: `text-ink-muted`, no tick, border stays `border-line-strong`.
4. `help.onSkip` stays ("Přeskočit krok" in the hint card).

### 2.5 `tests/_shared.ts`: retry helper

```ts
/** Keep-mode retry: call `unlock` each time the shell starts a new try (attempt > 0 changed),
 *  e.g. to clear a `saved` / `sent` / `inserted` flag so the person can fix their work. */
export function useRetryUnlock(attempt: number, unlock: () => void) {
  const ref = useRef(unlock);
  useEffect(() => {
    ref.current = unlock;
  });
  useEffect(() => {
    if (attempt > 0) ref.current();
  }, [attempt]);
}
```

### 2.6 All 20 tests: retry-ready (desktop only; mobile comes in phase 7)

For each test do exactly what `05-tests.md` §2 lists in the column "Phase 2". In short:
- `definition.ts`: add `retry` and `retryText` (texts given in `05-tests.md` §2), remove `passTimeMs`.
- `score.ts`: make sure a fully correct state returns score **exactly 1** and `criticalError` is set **only** for the irreversible actions listed (remove it where `05-tests.md` says "drop critical"; keep the information in `details`).
- `Component.tsx`: accept `attempt`; keep-mode tests that lock themselves after submit call `useRetryUnlock(attempt, () => setState(s => ({ ...s, saved: false })))` (field names per test in `05-tests.md`).
- `score.test.ts`: add the cases listed in `05-tests.md` §2.
- Also `l0-gate/definition.ts` (dev only): `retry: "reset"`, `retryText: () => "Zkuste to prosím ještě jednou."`.

Add `tests/definitions.test.ts`:
- every `ALL_TESTS` entry has `retry` ∈ {reset, keep} and a non-empty `retryText(v, role)` for every variant and role;
- no `retryText` / `help` / `instruction` contains `špatně`, `chyba`, `chybně`, `neúspěch` (case-insensitive);
- every instruction ≤ 25 words.

### 2.7 Dev sandbox (`shell/DevSandbox.tsx`)

- Show a **dev-only points panel** beside the frame, fed by `onDevTick`: active time (s), points, help used, wrong tries, plus the deadlines (`passDeadlineMs(false/true)`, `TIME_LIMIT_MS`). Clearly titled "Jen pro vývoj – účastník body nevidí".
- Result badge: `pass` green, `fail` red, and print `endReason`, `points`, `wrongAttempts`.
- The page already returns "Not available" in production; keep that.

### 2.8 Done when (phase 2)

- [ ] `npx tsc --noEmit`, `npm test`, `npm run lint` green.
- [ ] In `/assessment/dev` (desktop), for at least A1-L1, A2-L3, A4-L2, A5-L2: a wrong try shows the note and lets you continue (reset: test restarts after ~1 s; keep: your work stays); a right try ends with "✓ Hotovo"; waiting 39 s ends with "Pokračujeme dalším úkolem"; help adds −30 in the dev panel and does not end the test; at 26 s without help the dev panel shows 37 points and the result is `fail`.
- [ ] A4-L2 "click the link" in the phishing variant ends at once (critical) with the neutral feedback.
- [ ] Commit(s): `shell: points, time limit and retry in TestFrame`, `tests: retry rules for all 20 tests`.

---

## Part B: mobile layout (phase 5)

### 5.1 `shell/layout-mode.ts` (new)

```ts
"use client";
// Which layout a run uses. Decided once when the run starts (D9) and kept, so a test never
// switches layout in the middle. Phones: narrow viewport, or a landscape phone (short + touch).
import { useEffect, useState } from "react";
import { MOBILE_MAX_WIDTH_PX } from "../config";
import type { Layout } from "../test-types";

export const MOBILE_QUERY = `(max-width: ${MOBILE_MAX_WIDTH_PX}px), (max-height: 500px) and (pointer: coarse)`;

export function detectLayout(matches: (q: string) => boolean): Layout {
  return matches(MOBILE_QUERY) ? "mobile" : "desktop";
}

/** null until mounted (no window during SSR). `forced` wins (dev sandbox). */
export function useRunLayout(forced?: Layout): Layout | null {
  const [layout, setLayout] = useState<Layout | null>(forced ?? null);
  useEffect(() => {
    if (!forced) setLayout(detectLayout((q) => window.matchMedia(q).matches));
  }, [forced]);
  return layout;
}

/** Live: is the screen wider than tall? Used for the "turn your phone" overlay on the mobile layout. */
export function useLandscape(): boolean { /* matchMedia("(orientation: landscape)") + change listener */ }
```

Unit test `detectLayout` with a fake `matches`.

### 5.2 `stages/MobileStageLayout.tsx` (new)

Same props as `StageLayout` (`progress, title, hint, note, feedback, help, locked, actions, children`), except `children` is plain `ReactNode` (no scale function). It **fills its parent** (`flex h-full min-h-0 flex-col`), so the caller decides the height: the real flow wraps it in `h-dvh`, the dev sandbox in a fixed phone-sized box.

```
┌──────────────────────────────┐
│ 🐭 (BrandMark small)   Kolo 2 · úkol 1   Odejít │  44 px row
│ ┌──────────────────────────┐ │
│ │ Instruction (text-lg,     │ │  "Úkol" card, bg-accent-soft, rounded-2xl,
│ │ semibold, max 3 lines)    │ │  px-4 py-3; slot below for hint / note / feedback
│ │ hint · note · ✓ Hotovo    │ │  (fixed min-height, nothing jumps)
│ └──────────────────────────┘ │
│ ┌──────────────────────────┐ │
│ │                          │ │  the app area: flex-1, min-h-0, overflow-hidden,
│ │   MobileComponent        │ │  bg-white, border-y-2 (border-ok when done),
│ │   (fluid, scale 1)       │ │  FrameScaleContext { scale: 1, frameRef, frame }
│ │                          │ │  data-test-frame, tabIndex -1, `inert` when locked
│ └──────────────────────────┘ │
│ [💡 Nápověda]   [ Hotovo  ] │  footer: min-h-14 buttons, gap-3, px-3,
└──────────────────────────────┘  pb = max(12px, env(safe-area-inset-bottom))
```

Details:
- **Help button** (left, `attention` colours as on desktop; full width if there is no "Hotovo"). After `helpOffered` it gets the soft glow and the text "Poradit?" (short, so it fits). Tapping opens the **help sheet**.
- **Help sheet**: a bottom sheet **inside the app area**, over its lower part (max 55 % height), `attention-soft` background, grabber bar, `role="dialog" aria-label="Nápověda"`, focus moves into it. Content: bulb icon + hint text (text-lg), buttons "Rozumím" (closes the sheet; the highlights in the app stay on) and "Přeskočit krok" (secondary). No dark backdrop: the person must be able to look at the highlighted app. After closing, the footer button reads "Nápověda" again and reopens the sheet **at no extra cost** (help counts once).
- **Hotovo** (right, accent, `min-h-14`, `flex-1`).
- Header row: reuse `BrandMark small` and `LeaveForm small` from `components/top-bar.tsx`; progress label `text-sm text-ink-muted`, the 4 round segments as a 64 px wide bar.
- Everything uses tokens from `globals.css` (`bg-surface`, `bg-accent-soft`, `text-ink`, `border-line-strong`, `attention`, `ok`).
- The page never scrolls; only the app area may scroll **inside** (like a real app).

### 5.3 Rotate overlay and pause

In `TestFrame`, when `layout === "mobile"` and `useLandscape()` is true: render, over everything, a full-screen panel (`bg-surface`, centred): a phone-rotate SVG icon, Heading "Otočte prosím telefon na výšku", Lead "Úkol počká." While it shows, the clock is paused (second pause source, see 2.3). Nothing else changes.

### 5.4 `TestFrame` picks the layout

```ts
const mobile = layout === "mobile" && definition.mobile;
const Test = mobile ? definition.mobile!.component : definition.component;
```
- `mobile` → `MobileStageLayout`, children wrapped in `<FrameScaleContext.Provider value={{ scale: 1, frameRef, frame }}>` + the frame div (`relative size-full overflow-hidden bg-white text-slate-900 select-none`, same pointer/keydown counters).
- `layout === "mobile"` but no `definition.mobile` (only until phase 7 is complete, and for `L0-gate`): fall back to the desktop `StageLayout` (scaled). Log `console.warn` in development.
- Keyboard focus into the frame on mount stays (harmless on phones).

### 5.5 Stage 1 on phones

`Stage1` gets a `layout` prop (from the runner). `StepRun` renders `MobileStageLayout` when mobile (children = the Step, centred with `p-4`). Check every Step in `stages/stage1/steps.tsx` at 360 px width:
- replace fixed widths like `w-[min(560px,calc(100vw-7rem))]` with `w-full max-w-[560px]`;
- the hover Step already reveals on tap/focus; make sure the hint text says "Klepněte" on mobile (pass `layout` into `StepDef` texts or give each Step `titleMobile`/`helpMobile` where it says "Najeďte myší" / "klikněte");
- the drag Step uses `mock-os/drag.tsx` (works with touch and tap-tap).

### 5.6 Dev sandbox: mobile preview

`DevSandbox` gets a "Rozložení" select: `Počítač` | `Mobil 390×844` | `Mobil 360×640` | `Mobil 430×932`. For mobile it renders `TestFrame layout="mobile"` inside a box of exactly that size (`style={{ width, height }}`, `rounded-[28px] border-8 border-slate-800 overflow-hidden`, centred). This lets you test phone layouts on a desktop browser. Real devices are still checked in phase 9.

### 5.7 Done when (phase 5)

- [ ] On a phone-sized window (Chrome devtools device mode, 390×844), `/assessment` shows Stage 1 and the rounds in `MobileStageLayout`; tests without a mobile version fall back to the scaled desktop layout.
- [ ] Rotating to landscape shows the overlay and the dev panel time stops; rotating back continues.
- [ ] Help sheet opens, "Rozumím" closes it, highlights stay, reopening does not count help twice.
- [ ] Unit tests for `detectLayout` and `testTexts`; `tsc`, `npm test`, `lint` green.
- [ ] Commit: `shell: mobile stage layout, layout per run, rotate overlay`.
