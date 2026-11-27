# Assessment tests — implementation plan

This folder is the build plan for the Digital Ready assessment tests. It is written for an implementer (human or a smaller model) who did not take part in the design discussion. Read this README fully, then pick a test file.

- **Shared contract:** this README. Every test must follow it.
- **One file per test:** `level-0/` and `area-N-*/` folders, one `.md` per test.
- **Template for new tests:** [`_template.md`](_template.md).
- **Background:** `docs/challenge.md` (what we build), `docs/reference/digcomp-3.0.md` (competences), `.claude/agents/assessment-designer.md` (privacy and design rules). Where this README differs from the agent file (adaptive rule, Highly advanced level), **this README wins**; the agent will be updated to match.

## 1. What we are building

An employee opens `/assessment`. The **runner** (the "mother component") shows one short task at a time inside a fixed **test frame** (a `div` that looks like a small PC screen). Each task is a React component that imitates a real PC situation: move a file, spot a phishing e-mail, fix a print error. When the task ends, the component's result is converted into a unified **outcome** (`pass` / `ok` / `fail`), and the runner picks the next task: one level up, the same level, or one level down. At the end the employee gets a level per DigComp area.

```
/assessment
┌──────────────────────────────────────────────────────────┐
│  Oblast 4 · Bezpečnost        ● ● ○ ○ ○   (progress)     │  ← runner header
│  "Zamkněte počítač, než odejdete."                        │  ← instruction (from definition)
│ ┌──────────────────────────────────────────────────────┐ │
│ │                                                      │ │
│ │           <TestComponent /> renders here             │ │  ← test frame, 960×600 logical px
│ │                                                      │ │
│ └──────────────────────────────────────────────────────┘ │
│                                        [ Hotovo ]         │  ← only if completion = "button"
└──────────────────────────────────────────────────────────┘
```

## 2. Levels

| Our level | DigComp 3.0 level | 8-level scale (DigComp 2.2, Table A3) | Measured by |
|---|---|---|---|
| 0 | below DigComp: **pre-requisites** (§2.4.2) | — | Level 0 gate, first attempt only |
| 1 | Basic | 1–2 | `A*-L1-*` tests |
| 2 | Intermediate | 3–4 | `A*-L2-*` tests |
| 3 | Advanced | 5–6 | `A*-L3-*` tests |
| 4 | Highly advanced | 7–8 | `A*-L4-*` tests |

Caveat to keep in mind and say honestly in the pitch: Highly advanced in DigComp includes leading and guiding others, which a 30-second task cannot show. Our L4 tasks measure the *complex/specialised problem* part only.

## 3. Does DigComp define a scoring system?

**No.** DigComp 3.0 defines competences, proficiency levels, competence statements and *intended* learning outcomes, and explicitly leaves measurement to adopters (Annex 2, A2.2 step 6; §2.5 "intended, not achieved"). Related EU instruments exist (the Digital Skills Indicator built on DigComp for Eurostat surveys, and the DigCompSAT self-assessment), but neither is a task-based scoring scheme we can reuse directly.

So we define our own, anchored on DigComp in three ways:
1. Every test is tagged with DigComp competence IDs (`"4.2"`) and, where possible, the statement or learning outcome it implements (`CS4.2.14`, `LO4.2.15`).
2. Our levels 1–4 are the DigComp proficiency levels, and the pass/ok distinction maps onto the bottom/top half of each level in DigComp's own 8-level table (Table A3). See §6.3.
3. The summary flag "basic digital skills" mirrors the Digital Skills Indicator logic: at least Basic in **all five** areas. (Verify the exact DSI rule before claiming it on stage.)

## 4. Code layout

All of this is client-side React inside the existing Next.js app in `web/`. Read `web/AGENTS.md` and `web/README.md` first (Next 16 has breaking changes). Test components and the runner are `"use client"` components.

```
web/src/assessment/
  types.ts                    # all shared types from §5
  config.ts                   # thresholds and limits from §6 and §7 (single source)
  engine/
    outcome.ts                # classifyOutcome()             (§6.1)
    staircase.ts              # nextLevel(), shouldStopArea()  (§7)
    estimate.ts               # estimateArea(), summarise()   (§6.3)
    variants.ts               # pickVariant()                 (§8)
    *.test.ts                 # unit tests (vitest), required
  shell/
    TestFrame.tsx             # hosts ONE test: timer, report/complete wiring, interaction counter
    AssessmentRunner.tsx      # the mother component: Level 0, areas, staircase, results
    ResultsSummary.tsx        # per-area levels for the employee
  mock-os/                    # shared fake-PC UI kit (§9), reused by all tests
  mock-data/                  # fictional names, files, e-mails (§10)
  tests/
    registry.ts               # exports ALL_TESTS: TestDefinition[]
    l0-gate/                  # one folder per test, see §11
    a1-l1-move-file/
    ...
web/src/app/assessment/page.tsx       # renders <AssessmentRunner />
web/src/app/assessment/dev/page.tsx   # dev sandbox (§12)
```

Libraries to add: `@dnd-kit/core` (drag and drop with keyboard support) and `vitest` (unit tests, add an `npm run test` script). Do not add a chart library; charts are simple SVG in the kit.

## 5. The test interface

```ts
// web/src/assessment/types.ts
export type AreaId = 1 | 2 | 3 | 4 | 5;
export type Level = 1 | 2 | 3 | 4;              // DigComp Basic..Highly advanced
export type Role = "nurse" | "doctor" | "admin" | "other";
export type Outcome = "pass" | "ok" | "fail";
export type Ksa = "knowledge" | "skill" | "attitude";

export interface CompetenceRef {
  id: string;            // DigComp competence, e.g. "4.2"
  refs?: string[];       // competence statements / learning outcomes, e.g. ["CS4.2.14", "LO4.2.15"]
}

export interface TestDefinition {
  id: string;                    // "A4-L2-phishing"  (same as the plan file name)
  area: AreaId | 0;              // 0 only for the Level 0 gate
  level: Level | 0;
  competences: CompetenceRef[];  // first entry = primary competence; at least one
  ksa: Ksa[];
  aiLabel: "explicit" | "implicit" | "none";   // DigComp AI label
  title: string;                 // English, for dev sandbox and admin
  instruction: string;           // Czech, shown by the runner above the frame (may depend on variant: see instructionFor)
  instructionFor?: (variant: number, role: Role) => string;
  timeLimitMs: number;           // hard limit, ≤ 30_000
  passTimeMs?: number;           // finishing with a high score within this time = "pass"; default config.DEFAULT_PASS_TIME_MS
  completion: "auto" | "button"; // "button": the runner shows a [Hotovo] button that calls complete()
  variantCount: number;          // ≥ 3 for L1–L4 tests (needed for "ok → same level" repeats and retakes)
  component: React.ComponentType<TestComponentProps>;
}

export interface TestComponentProps {
  variant: number;               // 0..variantCount-1, chosen by the runner
  role: Role;                    // lets a test swap scenario skins per role
  report: (r: TestReport) => void; // call on EVERY meaningful state change (latest wins)
  complete: () => void;          // call when the task is naturally finished (completion "auto")
  disabled: boolean;             // true after completion or time-out: ignore further input
}

export interface TestReport {
  score: number;                 // 0..1, computed by the test's pure score() function
  criticalError?: boolean;       // safety-relevant mistake (opened phishing link...) → always "fail"
  details: Record<string, unknown>; // test-specific, JSON-serialisable, NO personal data
}

export interface TestResult {
  testId: string;
  area: AreaId | 0;
  level: Level | 0;
  competences: CompetenceRef[];
  variant: number;
  score: number;
  criticalError: boolean;
  outcome: Outcome;              // computed by the shell, never by the test
  durationMs: number;
  timedOut: boolean;
  interactionCount: number;      // pointer + key events inside the frame, counted by TestFrame
  startedAt: string;             // ISO
  details: Record<string, unknown>;
}
```

### Rules for test components

1. **The test never decides the outcome and never measures time.** It only reports a `score` (and maybe `criticalError`). Time, timeout and outcome belong to `TestFrame`.
2. **Report early, report often.** Call `report()` after every state change that changes the score. On time-out the shell uses the last report. If a test never reports, the shell assumes `score: 0`.
3. **Scoring is a pure function.** Each test exports `score(state, variant): TestReport` from its own `score.ts` and has a unit test for it (correct answer = 1, typical wrong answers, critical error). The component just keeps state and calls `report(score(state, variant))`.
4. **No randomness inside the component.** Everything random comes from `variant`. Shuffles use a seeded shuffle keyed by `variant` so the same variant always looks the same (needed for comparing retakes and for debugging).
5. **Fits the frame.** Design for 960×600 logical pixels. `TestFrame` scales the frame to the available width with a CSS transform, so tests can use fixed pixel layouts.
6. **Accessible.** Every drag action has a click or keyboard alternative (dnd-kit keyboard sensor, or "select, then click target"). Targets ≥ 44 px. Never rely on colour alone. No sound.
7. **Czech UI text, English code.** All visible strings live in the test's `variants.ts` or `definition.ts`, not scattered in JSX.
8. **Fictional data only.** Use `mock-data/`. Never real patients, staff or e-mail addresses. Links are never real `href`s (`href="#"` + `preventDefault`).
9. **No visible countdown.** The 30-second limit is enforced silently; a stopwatch creates stress and slows older users further (agent principle P12).

## 6. Unified scoring

### 6.1 Outcome of one test (`engine/outcome.ts`)

```ts
classifyOutcome({ score, criticalError, durationMs, timedOut, passTimeMs }): Outcome
```

Applied in this order:

| # | Condition | Outcome |
|---|---|---|
| 1 | `criticalError` | `fail` |
| 2 | `score < OK_SCORE` (0.5) | `fail` |
| 3 | `score ≥ PASS_SCORE` (0.8) **and** not timed out **and** `durationMs ≤ passTimeMs` | `pass` |
| 4 | otherwise (0.5–0.8, or high score but slow / timed out) | `ok` |

Meaning: **pass** = solved correctly and fluently → try the next level. **ok** = solved, but partly or slowly → stay. **fail** = not solved or unsafe → go down.

Defaults in `config.ts`: `PASS_SCORE = 0.8`, `OK_SCORE = 0.5`, `DEFAULT_PASS_TIME_MS = 20_000`, `TIME_LIMIT_MS = 30_000`. A test may set its own `passTimeMs` (reading-heavy tests use 25 000); it must justify that in its plan file.

### 6.2 Partial credit guidance for test authors

Every plan file states its rubric explicitly. Common patterns:
- **Single choice with graded alternatives:** best answer 1.0, acceptable-but-worse 0.5–0.7 (lands on `ok`), wrong 0–0.3.
- **Find N items:** `max(0, hits − 0.5 × falsePositives) / N`, clamped to 0..1.
- **Match / sort into slots:** `correctSlots / totalSlots`.
- **Order:** share of correctly ordered pairs (only pairs whose order is keyed).
- **Settings tasks:** `correctSettings / keyedSettings`; untouched non-keyed settings are neutral.

### 6.3 Area estimate (`engine/estimate.ts`)

Input: the list of `TestResult`s of one area in the order taken. Output:

```ts
interface AreaEstimate {
  area: AreaId;
  level: 0 | Level;          // highest level L with outcome pass or ok, after the consistency rule
  scale8: number;            // 0..8 on DigComp 2.2's eight-level scale
  confidence: "normal" | "low";   // low = only 1 test taken, or contradictory results
  testsTaken: number;
}
```

Rules:
1. `level` = highest level L at which the user got `pass` or `ok`. If there is none, `level = 0` ("below Basic").
2. **Consistency:** if the user also has a `fail` at a level ≤ L that was taken *after* the pass/ok at L, use the lower of the two levels and set `confidence = "low"` (a lucky guess is the likely explanation).
3. `scale8`: `2L` if the outcome at L was `pass` (top of the level), `2L − 1` if `ok` (bottom of the level), `0` if `level = 0`. This is exactly DigComp's Table A3 split ("at the bottom of the Basic level individuals require guidance… at the top… with little or no guidance").
4. Overall summary: the five area levels, plus `basicDigitalSkills = every area level ≥ 1` (DSI-style, see §3).

Per-competence data is **not** estimated per person (too few data points). Each `TestResult` keeps its `competences`, so the manager view can later aggregate pass rates per competence across a department. This is the matrix-sampling argument from the agent file (P10).

## 7. Adaptive flow (`engine/staircase.ts`, `shell/AssessmentRunner.tsx`)

```
first attempt only:  Level 0 gate ── not passed ──► "personal onboarding" screen, END (no score)
                          │ passed
                          ▼
for each area 1..5 (fixed order):
    level = START_LEVEL (2)
    repeat:
        run test (area, level) with an unused variant
        pass → level = min(level + 1, 4)
        ok   → level stays
        fail → level = max(level − 1, 1)
    until shouldStopArea(history)
results screen
```

`shouldStopArea(history)` returns true when **any** of:
- `MAX_TESTS_PER_AREA` (3) tests were taken in this area;
- **bracketed:** there is a `pass` or `ok` at level L and a `fail` at level L + 1;
- **stable:** two `ok` results at the same level;
- **ceiling:** `pass` at level 4;
- **floor:** `fail` at level 1 for the second time, or `fail` at level 1 directly after a `fail` at level 2.

**Time budget.** Typical tests take 10–20 s, so ~12 tests ≈ 3–4 min. Worst case is 5 × 3 × 30 s = 7.5 min, which breaks the 5-minute promise, so the runner keeps a global clock: once `SOFT_BUDGET_MS` (270 000) has elapsed, every remaining area gets only **one** test at its start level, and its estimate is marked `confidence: "low"`. Put the numbers in `config.ts` so the team can tune them.

**Start level.** Default `START_LEVEL = 2`. If the Level 0 gate took more than `SLOW_GATE_MS` (20 000), start every area at level 1.

**Between tests** the runner shows a neutral 600 ms transition ("Další úkol…"). It does **not** say whether the answer was right (that would bias the next answers and stress people). Friendly per-test feedback is shown only on the results screen.

**Level 0 gate** (see `level-0/L0-gate.md`) is not part of the staircase. Shown only when the employee has no passed gate yet (for now: a `localStorage` flag or a `?first=1` query param; persistence comes later).

## 8. Variants (`engine/variants.ts`)

- Every L1–L4 test has **at least 3 variants**: same competence, same difficulty, different surface (names, files, wording, positions of distractors).
- `pickVariant(testId, attemptSeed, used)` picks a variant not yet used in this attempt; `attemptSeed` comes from the runner (random per attempt) so retakes see different variants.
- Tests may also skin a variant per `role` (e.g. the SBAR form for clinicians, meeting minutes for admin). Difficulty must stay the same across skins.

## 9. Mock-OS kit (`mock-os/`) — build this before the tests

Shared "fake PC" components. Tests compose these; they must not re-implement them. Visual style: a neutral, Windows-like desktop (not a copy of any real product's branding), Czech labels.

| Component | Used by | Notes |
|---|---|---|
| `Screen` | all | 960×600 frame background, optional taskbar with clock, Wi-Fi icon, start button |
| `Window` | most | title bar with (decorative) minimise / maximise / close, optional menu bar |
| `FileExplorer` | A1-L1 | folder list + file list, draggable files, droppable folders, context menu "Přesunout do…" for keyboard users |
| `MailClient` | A4-L2, A4-L3, A3-L3 | message list, reading pane, sender shows display name, hover/focus reveals real address; link hover shows real URL in a status bar |
| `ComposeMail` | A4-L3 | To with removable chips + address-book suggestions, attachments with remove + "Připojit" picker, toggles row |
| `ChatApp` | A2-L1 | conversation list + thread + composer with 📎 attach and send |
| `FilePicker` | A2-L1, A4-L3 | modal listing files to choose |
| `Dialog` | many | modal with title, body, buttons |
| `SettingsPanel` | A2-L3, A2-L4, A5-L2, A5-L3 | rows of `Toggle`, `Select`, `Slider` with labels |
| `NisWindow` | A1-L3, A3-L1, A4-L1, A5-L2, A5-L3 | fake hospital information system window (patient header, tabs). Neutral styling, invented product name "NIS" only |
| `BrowserWindow` | A1-L2, A1-L4, A5-L3 | tabs, address bar, page area, error page |
| `MiniChart` | A3-L4 | SVG bar/line/pie chart from data + options (y-axis min, sort, labels) |
| `DndProvider`, `Draggable`, `DropZone` | A1-L1, A2-L2, A3-L2, A1-L4, A5-L4 | thin wrappers over dnd-kit with keyboard sensor and "click to pick, click to drop" fallback |
| `Hotspot` | A1-L3 | clickable region that toggles "marked" state, with visible outline and `aria-pressed` |

Build only what the first tests need, then extend.

## 10. Mock data (`mock-data/`)

- `people.ts`: invented Czech names for patients and staff. Never use real people; avoid names of FN Brno staff you may meet at the event.
- E-mail addresses: staff `jmeno.prijmeni@fnbrno.cz` (the client's domain is fine for clearly fictional people); external/phishing addresses use invented domains and are display text only.
- Clinical values (lab results, SpO2…) must look plausible: ask a clinician mentor to glance at A1-L3 and A3-L2 before the demo.

## 11. Per-test folder contents

```
web/src/assessment/tests/a4-l2-phishing/
  definition.ts      # export const definition: TestDefinition
  variants.ts        # all Czech strings and per-variant data
  score.ts           # export function score(state, variant): TestReport  (pure)
  score.test.ts      # vitest: correct → 1, typical wrong answers, critical error
  Component.tsx      # "use client"; state + kit components; calls report()/complete()
```

Register every test in `tests/registry.ts`. The runner looks tests up by `(area, level)`; if several tests exist for the same cell later (rotation pool, §14), it picks one at random per attempt.

## 12. Dev sandbox (`/assessment/dev`)

Required, because everybody builds tests in parallel:
- dropdowns: test (from registry), variant, role;
- renders the test in a real `TestFrame` with the real timer;
- after completion shows the `TestResult` JSON and the computed outcome;
- buttons: "restart", "next variant".

Only enabled when `process.env.NODE_ENV !== "production"` or with `?dev=1`.

## 13. Implementation order

1. `types.ts`, `config.ts`, `engine/*` with unit tests. **Done when:** `npm run test` passes for outcome, staircase (incl. every stop rule) and estimate.
2. `TestFrame` + dev sandbox + one trivial dummy test. **Done when:** the dummy test can pass, ok and fail in the sandbox, and time-out uses the last report.
3. `AssessmentRunner` with the dummy test registered for all 20 cells. **Done when:** a full run produces 5 area estimates and respects the stop rules.
4. Mock-OS kit pieces as needed, then tests in this order (tracer bullet first): `L0-gate`, all five `L1` tests, then `L2`, `L3`, `L4`.
5. `ResultsSummary` (area levels in plain Czech + per-test feedback lines).
6. Later, not in this plan: saving results via Prisma, recommendations, manager view.

Each test plan has its own acceptance checklist; a test is done when its checklist passes in the sandbox and its `score.test.ts` passes.

## 14. Test catalogue

| Area | L1 Basic | L2 Intermediate | L3 Advanced | L4 Highly advanced |
|---|---|---|---|---|
| — | [L0 gate](level-0/L0-gate.md) (prerequisites) | | | |
| 1 Information | [Move a file](area-1-information/A1-L1-move-file.md) · 1.3 | [Find the valid guideline](area-1-information/A1-L2-search-guideline.md) · 1.1 | [Check the AI summary](area-1-information/A1-L3-check-ai-summary.md) · 1.2 | [Rank sources for a decision](area-1-information/A1-L4-source-triage.md) · 1.2 |
| 2 Communication | [Send the file in chat](area-2-communication/A2-L1-send-file-chat.md) · 2.2 | [Pick the right channel](area-2-communication/A2-L2-choose-channel.md) · 2.1 | [Secure the case meeting](area-2-communication/A2-L3-meeting-settings.md) · 2.4 | [Set sharing permissions](area-2-communication/A2-L4-share-permissions.md) · 2.2 |
| 3 Content | [Bold the allergy](area-3-content/A3-L1-bold-allergy.md) · 3.2 | [Fill the handover form](area-3-content/A3-L2-structured-handover.md) · 3.2 | [Build a mail rule](area-3-content/A3-L3-mail-rule.md) · 3.4 | [Fix the misleading chart](area-3-content/A3-L4-fix-chart.md) · 3.2 |
| 4 Safety | [Lock the screen](area-4-safety/A4-L1-lock-screen.md) · 4.1 | [Phishing or not?](area-4-safety/A4-L2-phishing.md) · 4.2 | [Check before sending](area-4-safety/A4-L3-secure-send.md) · 4.2 | [MFA push + fake IT call](area-4-safety/A4-L4-mfa-vishing.md) · 4.1 |
| 5 Problem solving | [Printer offline](area-5-problem-solving/A5-L1-printer-offline.md) · 5.1 | [Adjust to a need](area-5-problem-solving/A5-L2-adjust-setting.md) · 5.2 | [NIS won't load](area-5-problem-solving/A5-L3-nis-wont-load.md) · 5.1 | [Match assistive tools](area-5-problem-solving/A5-L4-assistive-match.md) · 5.2 |

**Primary competences covered:** 1.1, 1.2, 1.3, 2.1, 2.2, 2.4, 3.2, 3.4, 4.1, 4.2, 5.1, 5.2 (plus secondary 2.5, 2.6, 3.1, 4.3 via tags). These are the ones most relevant for a NIS rollout.
**Not yet covered as primary:** 2.3, 2.5, 2.6, 3.1, 3.3, 4.3, 4.4, 5.3, 5.4. Backlog ideas for a later rotation pool (same `(area, level)` cells, picked at random):
- 1.3 L2 — rename files to the ward's naming convention.
- 2.5 L1 — pick the appropriate reply tone to a patient's relative.
- 2.6 L2 — a colleague asks to use your logged-in account "just for a minute".
- 3.3 L3 — choose which images may be used on a ward poster (licence labels, AI-generated image).
- 4.3 L2 — tame notification overload during a night shift.
- 5.3 L3 — mark which steps of a paper process should be digitised and which must stay human.
- 5.4 — compare a self-confidence question asked before the test with the measured levels (calibration); can be done by the runner without a separate test.

## 15. Definition of done (whole plan)

- [ ] All 21 tests registered; each passes its own checklist in the sandbox.
- [ ] `npm run test` passes (engine + every `score.test.ts`).
- [ ] A full run as a strong user takes ≤ 5 min; a full run with only timeouts ends cleanly with all areas at level 0.
- [ ] No test shows a countdown, no real personal data appears anywhere, every drag has a keyboard/click alternative.
- [ ] `npm run lint`, `npx tsc --noEmit` and `npm run build` pass.
