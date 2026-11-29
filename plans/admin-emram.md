# Admin tab "Stupně připravenosti" (EMRAM-style stages) — implementation plan

**Status:** PLANNED · written 2026-11-27 · **Area:** frontend + data (no schema change)

Written for an implementer (human or a smaller model) who did not take part in the design discussion. **Read this whole file once, then work through section 9 in order.** Do not improvise interfaces: the types, function signatures and test cases are specified below. If something is unclear or the code differs from what this plan assumes, stop and write the question into a note (`docs/notes/`) instead of guessing.

Before coding also read: `CLAUDE.md` (privacy, UI principles, documentation duties), `web/AGENTS.md` (this Next.js version has breaking changes; the docs are in `web/node_modules/next/dist/docs/`), and `docs/notes/2026-11-27-2320-filip-regulatory-and-guidance-sources.md`.

--- 

## 1. What we are building (one paragraph)

The admin page `/admin` gets a second tab. Tab 1 is today's page, unchanged. Tab 2, **"Stupně připravenosti"**, shows an **EMRAM-inspired maturity ladder (stages 0–7) for every workplace and for the hospital as a whole**, computed only from the aggregated assessment results we already store. For each workplace it shows the stage, how strong the weakest area is, and **what is missing for the next stage**. Nothing per person, nothing new stored, no migration.

Why: the challenge brief says "Inspirací může být model EMRAM" and the manager view must show "pracoviště, která potřebují víc podpory". A stage ladder gives managers one number per workplace and a concrete next goal, and it gives the jury a recognisable frame ("like EMRAM, but for people").

## 2. What EMRAM is, and how we adapt it

**EMRAM** = *Electronic Medical Record Adoption Model* by HIMSS (Healthcare Information and Management Systems Society), created 2005. Facts we rely on (from HIMSS public material, see Sources):

- **Eight stages, 0 to 7.** Stage 0 is the starting point (ancillary systems such as laboratory, pharmacy, radiology not all in place); Stage 1 has those ancillary systems; the middle stages add clinical documentation, order entry with decision support, closed-loop medication administration; Stage 7 is the paperless, data-sharing top level. (Criteria were revised over time, e.g. 2018 added a strong cybersecurity focus. We do **not** copy stage contents.)
- **Cumulative / gated.** A stage counts only if **all capabilities of that stage are in place and all lower stages are achieved**. This is the property we borrow most strictly.
- **Criteria-based and objective**: a stage is a checklist, not an opinion. HIMSS validates the top stages (6, 7) by audit; lower stages are self-assessed.
- **Unit of measurement is the organisation** (a hospital's systems), not people. Used for benchmarking: "how many hospitals sit on each stage".

**EMRAM measures what a hospital has installed. We measure how ready the people are to use it.** So we adopt the *shape* (0–7, cumulative, checklist-style, roadmap to next stage, distribution view) and fill it with *our own* criteria.

| EMRAM idea | Our adaptation |
|---|---|
| Unit = hospital | Unit = **workplace** (pracoviště) plus **hospital total** |
| Stages 0–7 | Stages 0–7, same count so the parallel is obvious on stage |
| A stage = all capabilities operational | A stage = **the criterion holds in all five DigComp areas** (weakest area decides) |
| Lower stages must be achieved first | Same: evaluate 1, 2, 3 … and stop at the first unmet stage |
| Roadmap: what is missing for the next stage | "Co chybí k dalšímu stupni": areas that block the next stage, with current % vs target % |
| Benchmark: hospitals per stage | Distribution: **workplaces per stage** |
| Validated by HIMSS | **No validation.** Plain, explainable rule. Say "orientační" (indicative) in the UI |

### Honesty and trademark rules (mandatory)

- EMRAM is a HIMSS trademark. In the UI and pitch say **"inspirováno modelem EMRAM"** and **"nejde o oficiální hodnocení HIMSS"**. Never write "EMRAM stage 3" or imply that a workplace has an EMRAM stage.
- Our stages are a **rule on aggregated data**, not an AI judgement (AI Act Annex III point 4, see CLAUDE.md). No LLM, no learned model, no hidden weights.
- Stages **describe a workplace; they never trigger anything** (GDPR Art. 22): no mandatory training, no access change, no HR flag. The tab says so in one line.

## 3. The stage model (single source of truth: one config table)

Input per person = their **latest finished attempt**, already turned into `AreaScores` (`scoreAreas` in `web/src/assessment/scoring.ts`): one level per DigComp area, `below_basic | basic | intermediate | advanced`.

For a group (a workplace, or the pooled hospital) and an area, define

> `reached(area, L)` = % of people **measured in that area** whose level is **at least L** (rounded to a whole percent, `Math.round`).

An area counts as *measured* for a group only if at least `MIN_GROUP_SIZE` (5) people have a score in it; otherwise `reached` is **unknown** and any criterion on that area is **not met** (the gap says "zatím málo odpovědí"). This mirrors `summarizeWorkplaces` in `web/src/lib/aggregate.ts`.

A stage has a list of criteria; **every criterion must hold in every one of the five areas**. A stage is *achieved* if its criteria hold **and** the previous stage is achieved. The group's stage = highest achieved stage.

| Stage | Czech name (`nameCs`) | Criteria (in every area) |
|---|---|---|
| 0 | Na startu | none (needs only a visible group: ≥ 5 respondents) |
| 1 | První jistota | ≥ 50 % at **Základní** or higher |
| 2 | Většina zvládá základy | ≥ 75 % at Základní or higher |
| 3 | Základy má každý | ≥ 90 % at Základní or higher |
| 4 | První pokročilejší | stage 3 **and** ≥ 25 % at **Středně pokročilá** or higher |
| 5 | Polovina je jistá | ≥ 50 % at Středně pokročilá or higher |
| 6 | Tři čtvrtiny jsou jisté | ≥ 75 % at Středně pokročilá or higher |
| 7 | Opora pro ostatní | ≥ 90 % at Středně pokročilá or higher **and** ≥ 20 % at **Pokročilá** |

Cumulative gating means stage 4 also needs the stage 3 criterion, and so on; you do **not** repeat lower criteria in the table. Level labels come from `AREA_LEVEL_LABEL_CS` in `web/src/assessment/areas.ts` (do not retype them).

**Design reasons (put these in the decision note):**
- *Breadth before depth*: first everybody has the basics (stages 1–3), then the group deepens (4–6), then it has people who can help others (7). This matches change-management practice (ADKAR "Knowledge/Ability", PMI change readiness) and DigComp's idea that Basic comes first.
- *Weakest area decides*, like EMRAM's "all capabilities": a workplace that is great at documents but unsafe in security is not "ready". It also tells managers **which** area to support.
- *Thresholds are tunable* in one file. They are a proposal to agree with the mentor (open question O1), not a fact about hospitals.
- Stage 7 uses Advanced as "champions who can help colleagues", which is what a NIS rollout needs.

## 4. Privacy and compliance checklist (this feature must pass every line)

| Rule (from CLAUDE.md) | How this feature complies |
|---|---|
| Management sees aggregates only; below `MIN_GROUP_SIZE` hidden, exact small count never shown | Workplaces with 1–4 respondents show "Méně než 5 odpovědí, skryto". The EMRAM tab **never shows respondent counts at all** (only percentages and stages). |
| No per-person view, list or timing | Input is `LatestResult[]` (same as today); output types contain no person data; a unit test pins the output shape. |
| Hospital total must not leak small groups | Hospital stage is pooled **only from workplaces that are visible (≥ 5)**. Pooling hidden groups would let someone subtract the visible rows and recover the hidden group's percentages (differencing). Written into the note. |
| No new stored data | **No schema change, no migration, no new column.** Only reads existing `Attempt`/`Answer`. |
| Purpose limitation, no automated decisions (Art. 22) | A visible sentence: stage is a planning aid; nobody gets mandatory training or an evaluation because of it. |
| No emotion inference (AI Act 5(1)(f)) | Stages use explicit task results only. No timing/behaviour signals (`durationMs` is never read). |
| AI Act high-risk | Plain rule in `stages.ts`; the tab explains the rule ("Jak se stupeň počítá"). |
| Transparency | `/privacy` gets one added sentence (step 8). |
| Accessibility WCAG 2.1 AA | Tabs are real links with `aria-current`; meaning never by colour alone (stage number + name + text); tables have `scope`/caption; targets ≥ 44 px; works with keyboard only. |
| No third-party scripts, no chart library | Plain HTML/CSS bars. **Add no npm dependency.** |
| Plain Czech, formal "vy", never shaming | Copy in section 7. No red, no "nejhorší", no "selhalo". Stage 0 is "Na startu", not "failed". |
| No gamification | The ladder is a map for managers, not points or badges for staff. It is only in `/admin`. |

## 5. Files

```
NEW   web/src/lib/emram/stages.ts            # the stage table (data only)
NEW   web/src/lib/emram/evaluate.ts          # pure functions: reached %, stage, gaps, summary
NEW   web/src/lib/emram/evaluate.test.ts     # vitest
NEW   web/src/lib/emram/describe.ts          # Czech sentences from criteria and gaps
NEW   web/src/lib/emram/describe.test.ts     # vitest
NEW   web/src/lib/emram/demo-data.ts         # seed profiles + level quota assignment (pure)
NEW   web/src/lib/emram/demo-data.test.ts    # asserts the demo shows the intended stages
NEW   web/src/app/admin/load-results.ts      # shared DB read: workplaces + latest result per person
NEW   web/src/app/admin/tabs.tsx             # <AdminTabs>
NEW   web/src/app/admin/emram-tab.tsx        # the new tab (server component)
EDIT  web/src/app/admin/page.tsx             # tabs, searchParams, move shared loading out
EDIT  web/prisma/seed.ts                     # synthetic respondents with realistic level spread
EDIT  web/src/app/privacy/page.tsx           # one sentence
EDIT  docs: note + progress entry + challenge.md + pitch.md   (section 8)
```

Nothing in `web/src/assessment/**` or `web/prisma/schema.prisma` changes.

## 6. Code specification

### 6.1 `web/src/lib/emram/stages.ts`

```ts
// EMRAM-inspired readiness stages. Data only: change thresholds here, nowhere else.
// Rule (see plans/admin-emram.md §3): a stage is achieved when every criterion holds in
// EVERY DigComp area and the previous stage is achieved. Not an official HIMSS EMRAM score.
import type { AreaLevel } from "@/assessment/types";

export type StageId = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type CriterionLevel = Exclude<AreaLevel, "below_basic">;
export type Criterion = { minLevel: CriterionLevel; minSharePct: number };
export type Stage = { id: StageId; nameCs: string; criteria: Criterion[] };

/** Ordered by id, 0..7. `evaluate.ts` relies on this order. */
export const STAGES: Stage[] = [
  { id: 0, nameCs: "Na startu", criteria: [] },
  { id: 1, nameCs: "První jistota", criteria: [{ minLevel: "basic", minSharePct: 50 }] },
  { id: 2, nameCs: "Většina zvládá základy", criteria: [{ minLevel: "basic", minSharePct: 75 }] },
  { id: 3, nameCs: "Základy má každý", criteria: [{ minLevel: "basic", minSharePct: 90 }] },
  { id: 4, nameCs: "První pokročilejší", criteria: [{ minLevel: "intermediate", minSharePct: 25 }] },
  { id: 5, nameCs: "Polovina je jistá", criteria: [{ minLevel: "intermediate", minSharePct: 50 }] },
  { id: 6, nameCs: "Tři čtvrtiny jsou jisté", criteria: [{ minLevel: "intermediate", minSharePct: 75 }] },
  {
    id: 7,
    nameCs: "Opora pro ostatní",
    criteria: [
      { minLevel: "intermediate", minSharePct: 90 },
      { minLevel: "advanced", minSharePct: 20 },
    ],
  },
];
```

### 6.2 `web/src/lib/emram/evaluate.ts`

Pure, no I/O, no React. Reuse `LatestResult` from `../aggregate`, `MIN_GROUP_SIZE` from `../config`, `AREAS` and `levelRank` from `@/assessment/areas`.

```ts
import { AREAS, levelRank } from "@/assessment/areas";
import type { AreaId } from "@/assessment/types";
import type { LatestResult } from "../aggregate";
import { MIN_GROUP_SIZE } from "../config";
import { STAGES, type CriterionLevel, type Stage, type StageId } from "./stages";

const LEVELS: CriterionLevel[] = ["basic", "intermediate", "advanced"];

/** Per area: % of measured people at each level or higher. Area missing = not enough people measured. */
export type ReachedPct = Partial<Record<AreaId, Record<CriterionLevel, number>>>;

export function reachedPct(group: LatestResult[], minGroupSize = MIN_GROUP_SIZE): ReachedPct {
  const out: ReachedPct = {};
  for (const { id } of AREAS) {
    const measured = group.filter((r) => r.scores[id] !== undefined);
    if (measured.length < minGroupSize) continue;
    const pct = {} as Record<CriterionLevel, number>;
    for (const level of LEVELS) {
      const n = measured.filter((r) => levelRank(r.scores[id]!) >= levelRank(level)).length;
      pct[level] = Math.round((n / measured.length) * 100);
    }
    out[id] = pct;
  }
  return out;
}

/** One unmet criterion in one area. `currentPct` null = not enough people measured. No counts of people anywhere. */
export type StageGap = { area: AreaId; minLevel: CriterionLevel; currentPct: number | null; targetPct: number };

function unmetCriteria(reached: ReachedPct, stage: Stage): StageGap[] {
  const gaps: StageGap[] = [];
  for (const { id: area } of AREAS) {
    for (const c of stage.criteria) {
      const current = reached[area]?.[c.minLevel] ?? null;
      if (current === null || current < c.minSharePct) {
        gaps.push({ area, minLevel: c.minLevel, currentPct: current, targetPct: c.minSharePct });
      }
    }
  }
  return gaps;
}

const shortfall = (g: StageGap) => g.targetPct - (g.currentPct ?? 0);

export type Evaluation = { stage: StageId; nextStage: StageId | null; gaps: StageGap[] };

/** Cumulative: walk 1, 2, 3 … and stop at the first stage whose criteria are not all met. */
export function evaluateStage(reached: ReachedPct, stages: Stage[] = STAGES): Evaluation {
  let achieved = 0; // index into `stages`
  for (let i = 1; i < stages.length; i++) {
    if (unmetCriteria(reached, stages[i]).length > 0) break;
    achieved = i;
  }
  const next = stages[achieved + 1];
  const gaps = next ? unmetCriteria(reached, next).sort((a, b) => shortfall(b) - shortfall(a) || a.area - b.area) : [];
  return { stage: stages[achieved].id, nextStage: next?.id ?? null, gaps };
}

/** Lowest share across the five areas: how strong the weakest area is. null if any area is unmeasured. */
export type WeakestPct = { basic: number | null; intermediate: number | null };

export function weakestPct(reached: ReachedPct): WeakestPct {
  const pick = (level: CriterionLevel) => {
    const values = AREAS.map(({ id }) => reached[id]?.[level]);
    return values.some((v) => v === undefined) ? null : Math.min(...(values as number[]));
  };
  return { basic: pick("basic"), intermediate: pick("intermediate") };
}

export type WorkplaceReadiness =
  | { id: string; name: string; status: "no_data" }
  | { id: string; name: string; status: "suppressed" }
  | ({ id: string; name: string; status: "ok"; weakest: WeakestPct } & Evaluation);

export type HospitalReadiness = {
  /** null when no workplace is visible. */
  evaluation: (Evaluation & { weakest: WeakestPct }) | null;
  /** Index = stage id (0..7): number of visible workplaces on that stage. */
  distribution: number[];
  /** Workplaces hidden because they have fewer than MIN_GROUP_SIZE respondents. */
  hiddenWorkplaces: number;
};

export function summarizeReadiness(
  workplaces: { id: string; name: string }[],
  results: LatestResult[],
  minGroupSize = MIN_GROUP_SIZE,
  stages: Stage[] = STAGES,
): { workplaces: WorkplaceReadiness[]; hospital: HospitalReadiness } {
  const visibleIds = new Set<string>();
  const rows: WorkplaceReadiness[] = workplaces.map((w) => {
    const group = results.filter((r) => r.workplaceId === w.id);
    if (group.length === 0) return { id: w.id, name: w.name, status: "no_data" };
    if (group.length < minGroupSize) return { id: w.id, name: w.name, status: "suppressed" };
    visibleIds.add(w.id);
    const reached = reachedPct(group, minGroupSize);
    return { id: w.id, name: w.name, status: "ok", weakest: weakestPct(reached), ...evaluateStage(reached, stages) };
  });

  const distribution = stages.map(() => 0);
  for (const r of rows) if (r.status === "ok") distribution[r.stage]++;

  // Pool ONLY visible workplaces (see plan §4: pooling hidden groups would allow differencing).
  const pooled = results.filter((r) => visibleIds.has(r.workplaceId));
  const reached = reachedPct(pooled, minGroupSize);
  const hospital: HospitalReadiness = {
    evaluation: visibleIds.size === 0 ? null : { weakest: weakestPct(reached), ...evaluateStage(reached, stages) },
    distribution,
    hiddenWorkplaces: rows.filter((r) => r.status === "suppressed").length,
  };
  return { workplaces: rows, hospital };
}
```

Notes for the implementer:
- `StageId` doubles as an array index into `distribution` because stage ids are 0..7 in order.
- Do not add a `respondents` field to any output type. That is deliberate (section 4).
- Keep the `stages` parameter: the tests use it to prove gating.

### 6.3 `web/src/lib/emram/describe.ts`

Czech text built **from the config**, so the explanation can never drift from the rule.

```ts
export function criterionCs(c: Criterion): string
//  "aspoň 75 % lidí na úrovni „Základní“ nebo vyšší"
export function stageRuleCs(stage: Stage): string
//  stage 0: `aspoň ${MIN_GROUP_SIZE} odpovědí na pracovišti`
//  else:    criteria joined with " a ", prefixed "ve všech pěti oblastech: "
//  e.g. stage 7: "ve všech pěti oblastech: aspoň 90 % lidí na úrovni „Středně pokročilá“ nebo vyšší a aspoň 20 % lidí na úrovni „Pokročilá“ nebo vyšší"
export function gapCs(gap: StageGap): string
//  currentPct !== null: "Bezpečnost: úroveň „Základní“ nebo vyšší zvládá 58 % lidí, cíl je 75 %"
//  currentPct === null: "Bezpečnost: zatím málo odpovědí k vyhodnocení"
```

Use `AREA_LEVEL_LABEL_CS`, `areaName` (both in `web/src/assessment/areas.ts`) and `MIN_GROUP_SIZE`. Czech typographic quotes „ “.

### 6.4 `web/src/lib/emram/demo-data.ts` (pure; used by the seed and by a test)

Purpose: the demo must show a **spread of stages** (and one clear weak area), deterministically, and a test must prove it. Random per-answer draws (what the seed does today) cannot guarantee that and, worse, the current seed only produces `below_basic` or `intermediate` (all placeholder tasks are Intermediate), so levels Základní and Pokročilá would never appear.

```ts
import type { AreaId, AreaLevel } from "@/assessment/types";
import type { StageId } from "./stages";

export type LevelShares = Record<AreaLevel, number>; // percentages, must sum to 100

export type DemoProfile = {
  workplace: string;                          // Workplace.code from seed.ts
  people: number;
  shares: LevelShares;                        // same for all areas ...
  overrides?: Partial<Record<AreaId, LevelShares>>; // ... except these
  expectedStage: StageId | null;              // null = hidden (< MIN_GROUP_SIZE)
};

export const DEMO_PROFILES: DemoProfile[] = [
  { workplace: "URG",  people: 6,  shares: { below_basic: 66, basic: 17, intermediate: 17, advanced: 0 }, expectedStage: 0 },
  { workplace: "INT",  people: 12, shares: { below_basic: 30, basic: 40, intermediate: 25, advanced: 5 },
    overrides: { 4: { below_basic: 45, basic: 35, intermediate: 15, advanced: 5 } },                    expectedStage: 1 },
  { workplace: "GPK",  people: 9,  shares: { below_basic: 22, basic: 45, intermediate: 33, advanced: 0 }, expectedStage: 2 },
  { workplace: "CHIR", people: 8,  shares: { below_basic: 0,  basic: 85, intermediate: 15, advanced: 0 }, expectedStage: 3 },
  { workplace: "EKO",  people: 6,  shares: { below_basic: 0,  basic: 67, intermediate: 33, advanced: 0 }, expectedStage: 4 },
  { workplace: "LAB",  people: 7,  shares: { below_basic: 0,  basic: 43, intermediate: 57, advanced: 0 }, expectedStage: 5 },
  { workplace: "IT",   people: 10, shares: { below_basic: 0,  basic: 20, intermediate: 60, advanced: 20 }, expectedStage: 6 },
  { workplace: "RAD",  people: 3,  shares: { below_basic: 34, basic: 33, intermediate: 33, advanced: 0 }, expectedStage: null },
];

/** Largest-remainder quotas, then a seeded shuffle. Deterministic for a given `random`. */
export function assignLevels(n: number, shares: LevelShares, random: () => number): AreaLevel[];

/** Answer rows that make `scoreAreas` return exactly `level` for one area, mimicking the adaptive staircase. */
export function answersForLevel(area: AreaId, level: AreaLevel): { taskId: string; level: "basic" | "intermediate" | "advanced"; outcome: "correct" | "wrong" }[];
```

`assignLevels` rules (this exact algorithm, so the expected stages above hold):
1. Order is `below_basic, basic, intermediate, advanced`. `exact[i] = shares[level_i] * n / 100` (**multiply first, then divide**, to avoid float noise).
2. `counts[i] = Math.floor(exact[i])`; `left = n − sum(counts)`.
3. Give the `left` extra people to the levels with the **largest fractional remainder**; **ties go to the lower level** (sort by remainder desc, then index asc).
4. Build the array, then Fisher–Yates shuffle with the injected `random`.

`answersForLevel` (taskIds are synthetic, e.g. `seed-a4-basic`; nothing reads them in admin):
- `below_basic` → `[basic wrong]`
- `basic` → `[intermediate wrong, basic correct]`
- `intermediate` → `[intermediate correct, advanced wrong]`
- `advanced` → `[intermediate correct, advanced correct]`

Hand-checked results with this algorithm (the test must confirm them): URG quotas 4/1/1/0; INT base 4/5/3/0 and area-4 override 5/4/2/1; GPK 2/4/3/0; CHIR 0/7/1/0; EKO 0/4/2/0; LAB 0/3/4/0; IT 0/2/6/2. Expected: workplaces on stages 0,1,2,3,4,5,6 (one each), RAD hidden, **hospital pooled stage 2**, distribution `[1,1,1,1,1,1,1,0]`. If a test fails, fix the *profile numbers*, not the algorithm, and keep the one-workplace-per-stage spread.

### 6.5 `web/src/app/admin/load-results.ts`

Move the shared read out of `page.tsx` (both tabs need it). Behaviour must stay identical to today:

```ts
import { scoreAreas } from "@/assessment/scoring";
import type { LatestResult } from "@/lib/aggregate";
import { prisma } from "@/lib/prisma";

export async function loadLatestResults(): Promise<{
  workplaces: { id: string; name: string }[];   // sorted by name, localeCompare "cs"
  latest: LatestResult[];                        // one per person: latest FINISHED attempt
}>
```
Same two queries as the current `Dashboard` (workplaces; finished attempts ordered by `finishedAt desc` with `answers { area, level, outcome }`) and the same "first one per `participantId` wins" loop. Never select or return `participantId` to the caller.

### 6.6 `web/src/app/admin/tabs.tsx`

Server component; links, not client state (works without JS, keyboard-friendly, shareable URL, no hydration).

```tsx
import Link from "next/link";

export type AdminTab = "overview" | "emram";

const TABS: { id: AdminTab; label: string; href: string }[] = [
  { id: "overview", label: "Pracoviště a kódy", href: "/admin" },
  { id: "emram", label: "Stupně připravenosti", href: "/admin?tab=emram" },
];

export function AdminTabs({ active }: { active: AdminTab }) {
  return (
    <nav aria-label="Části správy" className="mt-8 flex flex-wrap gap-2 border-b border-line print:hidden">
      {TABS.map((t) => {
        const on = t.id === active;
        return (
          <Link
            key={t.id}
            href={t.href}
            aria-current={on ? "page" : undefined}
            className={`-mb-px inline-flex min-h-12 items-center border-b-4 px-4 text-lg ${
              on ? "border-accent font-semibold text-ink" : "border-transparent text-ink-muted hover:text-ink"
            }`}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
```
Active state = bold + thick underline (not colour alone).

### 6.7 `web/src/app/admin/page.tsx` changes

1. Default export receives `searchParams` (Next 16: it is a **Promise**; verify in `web/node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/page.md`). Keep the `<Suspense>` wrapper and pass the promise down; `await` it inside `Admin`:
   ```tsx
   export default function AdminPage({ searchParams }: { searchParams: Promise<{ tab?: string | string[] }> }) {
     return <Suspense><Admin searchParams={searchParams} /></Suspense>;
   }
   // in Admin(): after the isAdmin() check
   const tab: AdminTab = (await searchParams).tab === "emram" ? "emram" : "overview";
   return <Dashboard tab={tab} />;
   ```
   The `isAdmin()` check stays **first**; the tab must never render for a non-admin.
2. `Dashboard({ tab })`: call `loadLatestResults()`, render header (Heading "Přehled", Lead, logout button; unchanged), then `<AdminTabs active={tab} />`, then `tab === "emram" ? <EmramTab workplaces={...} latest={...} /> : <OverviewTab ... />`.
3. `OverviewTab` = today's stats `<dl>`, "Pracoviště" section and "Přístupové kódy" section, **moved unchanged** (the extra count queries `codesTotal`, `codesUsed`, `needOnboarding` move here; `Stat`, `tint`, `WorkplaceTable` stay in this file). Visible result of tab 1 must be pixel-identical to today except for the tab bar.
4. Keep `print:hidden` on header and tab bar so printing codes still works.

### 6.8 `web/src/app/admin/emram-tab.tsx` (server component)

Props: `{ workplaces: {id; name}[]; latest: LatestResult[] }`. Calls `summarizeReadiness(workplaces, latest)`. Use only classes from the existing tokens (`bg-accent`, `bg-accent-soft`, `border-line`, `text-ink-muted`, …) and `Card` from `@/components/ui`. **Add no new colour tokens, no `style` colours.** Inline `style={{ width: "NN%" }}` for bar widths is fine.

Sections, top to bottom (one `h2` each, calm, lots of whitespace):

**A. Intro** (`h2` "Stupně připravenosti")
- One sentence: „Orientační stupeň 0 až 7 podle vzoru modelu EMRAM: pracoviště postoupí výš, až když dostatečný podíl lidí zvládá všech pět oblastí.“
- One sentence: „Nejde o oficiální hodnocení HIMSS ani o hodnocení lidí. Stupeň slouží jen k plánování podpory; nikdo kvůli němu nedostane povinné školení.“
- `<details>` with summary „Jak se stupeň počítá“: an `<ol>` of the 8 stages, each `Stupeň {id} – {nameCs}: {stageRuleCs(stage)}`, plus one line: „Platí vždy nejnižší oblast, a stupeň se získá jen po splnění všech nižších.“ Native `<details>` is keyboard- and screen-reader-accessible; make the `<summary>` at least 44 px tall.

**B. Hospital** (inside a `Card`)
- Big: `Celá nemocnice: stupeň {n}` with the name below (`text-4xl font-semibold` like `Stat`), small line „Počítáno z pracovišť s dostatečným počtem odpovědí.“ If `hospital.evaluation` is `null`: show „Zatím žádné pracoviště nemá dost odpovědí (aspoň {MIN_GROUP_SIZE}).“ and **skip the rest of B and C**.
- `<StageLadder stage={n} />`: an `<ol aria-label="Stupně 0 až 7">` of 8 items in a row (wrap on small screens). Each item shows the stage number (and the name from `sm:` up). Stages ≤ current: `bg-accent text-white`; the current one additionally has `aria-current="step"`, a thicker ring and a visible „Nyní“ label; later stages: `bg-line text-ink-muted`. Meaning is carried by number + the „Nyní“ text, not by colour.
- „Co chybí k dalšímu stupni“ list: first 3 of `evaluation.gaps` rendered with `gapCs`. If `nextStage === null`: „Nejvyšší stupeň je splněn.“

**C. Distribution** (`h2` „Kolik pracovišť je na kterém stupni“)
- 8 rows (stage 0..7): label `Stupeň {id}`, a bar (`bg-accent`, `h-3 rounded-full`, width = count / max(1, visible workplaces) × 100 %, `aria-hidden`), and the **count as visible text** (`tabular-nums`). Rows with 0 are kept (shows the empty top of the ladder).
- Under it: „Skrytá pracoviště (méně než {MIN_GROUP_SIZE} odpovědí): {hiddenWorkplaces}.“ only if > 0.

**D. Workplaces** (`h2` „Pracoviště“, subline „Nejdřív ta, kde se podpora vyplatí nejvíc.“)
- Table inside `overflow-x-auto rounded-3xl border border-line bg-surface`, `min-w-[46rem]`, sr-only `<caption>`. Columns: `Pracoviště` | `Stupeň` | `Základní a výš*` | `Středně pokročilá a výš*` | `Co chybí k dalšímu stupni`. Footnote under the table: „* Podíl lidí v nejslabší oblasti.“
- Rows: only `status === "ok"`, sorted by `stage` ascending, then by name (`localeCompare(..., "cs")`). Stage cell: **`{id} · {nameCs}`** (number first). Percent cells `{n} %`, or `–` when `null`. Last cell: the first 2 gaps via `gapCs`, as `<ul>`, or „Nejvyšší stupeň“ if `nextStage === null`.
- `status === "suppressed"` rows: show after the visible ones, `<td colSpan>` „Méně než {MIN_GROUP_SIZE} odpovědí, skryto“ (same wording as tab 1), **no number**.
- `no_data` workplaces: one paragraph below, same as tab 1: „Zatím bez odpovědí: A, B, C.“
- Do **not** colour-code stages red/amber/green. If you want a tint, reuse `tint()`-style `bg-need-*` on the stage cell only as a secondary cue (stage number stays the carrier).

Print: the EMRAM tab content may print; only the header and tab bar are `print:hidden`.

### 6.9 `web/prisma/seed.ts` changes

- Delete `SYNTHETIC` and the `pCorrect` logic; import `DEMO_PROFILES`, `assignLevels`, `answersForLevel` from `../src/lib/emram/demo-data`.
- For each profile: look up the workplace id by `code`; for each of the 5 areas call `assignLevels(people, overrides?.[area] ?? shares, random)`; then person `i` gets `levels[area][i]` in each area. Create the participant (`SYN###`, `level0Status: "passed"`) with one finished attempt whose answers are the concatenation of `answersForLevel(area, level)` over the 5 areas. `durationMs` random 20–60 s as today; `competence` is `` `${area}.1` `` (stored for task tuning only).
- Keep: demo codes, `SYNTHETIC_LEVEL0_NOT_PASSED` participants, the seeded `rng(42)`, the `finishedAt` spacing, and the final `console.log`. The seed must stay re-runnable (it already deletes `SYN*` first).
- Each profile's `people` need not exceed 5 for RAD (3 people, hidden on purpose).
- Unique constraint: `[attemptId, taskId]`. Task ids are unique per area+level (`seed-a{area}-{level}`), so the 2 answers per area never collide.

### 6.10 `/privacy` sentence

In `web/src/app/privacy/page.tsx`, section „Kdo co vidí“, append: „Vedení vidí také orientační stupeň připravenosti pracoviště. Počítá se jen ze souhrnu a nikdy z výsledků jednotlivců.“ (Nothing else changes; no new data is stored.)

## 7. Czech copy (keep it exactly, or improve it in the same plain tone)

Formal "vy", no IT jargon, nothing shaming. Do not write "špatně", "selhalo", "nejhorší", "slabé pracoviště". Say "kde se podpora vyplatí nejvíc". English terms from this plan (EMRAM, gating) appear only in the subtitle/intro as the model's name.

## 8. Documentation duties (CLAUDE.md requires them; do them in the same commits as the code)

Get timestamps with `date +%Y-%m-%d-%H%M`; author = your first name in lowercase.

1. **Decision note** `docs/notes/<ts>-<author>-emram-readiness-stages.md` (template in CLAUDE.md, `Type: decision`). Must contain: the options (EMRAM-style stages vs plain heat map only vs a single hospital score), the table in section 3 with the reasons, "weakest area decides", hospital pooled from visible workplaces only (differencing), no respondent counts shown, thresholds are a proposal (O1), "inspired by EMRAM, not HIMSS-validated" and the trademark rule, what was cut (section 10). Cite: HIMSS EMRAM, ADKAR, PMI change readiness, JA HEROES (workforce planning), per CLAUDE.md "when a design choice follows one of these, say so". **Pitch angle:** "EMRAM measures what a hospital has installed; we measure whether the people are ready to use it. Same ladder, applied to people, aggregated, never about individuals."
2. **Progress entry** `docs/progress/<ts>-<author>-admin-emram-tab.md` (template in CLAUDE.md), shown to the teammate before saving.
3. **`docs/challenge.md`**: in "Nice-to-haves" mark "EMRAM-style department stages" as done; in "Demo flow" extend the `/admin` step with „druhá záložka: stupně připravenosti 0–7 po pracovištích“. Update the seed description if it mentions respondent numbers. Keep `## How to run` working (it must: no new setup step).
4. **`docs/pitch.md`**: add an evidence-bank line (EMRAM framing, the one-workplace-per-stage demo, the privacy choices above).

## 9. Implementation order (small, verifiable steps; commit after each)

Work on a branch `feat/admin-emram`. Commit messages `<area>: <what>`, e.g. `admin: EMRAM stage model and tests`. From `web/`: `npm test`, `npx tsc --noEmit`, `npm run lint` must pass before each commit.

| # | Step | Done when |
|---|---|---|
| 1 | Create `stages.ts`, `evaluate.ts`, `describe.ts` exactly as in section 6 | `tsc` passes |
| 2 | Write `evaluate.test.ts` and `describe.test.ts` (cases below) | `npm test` green |
| 3 | Create `demo-data.ts` + `demo-data.test.ts` | test shows stages 0–6 one each, RAD hidden, hospital stage 2 |
| 4 | Update `prisma/seed.ts`; run `npm run db:seed` | seed prints respondent count; no errors; re-running works |
| 5 | Extract `load-results.ts`; refactor `page.tsx` into `Dashboard` + `OverviewTab` with `<AdminTabs>` (EMRAM tab = temporary placeholder text) | `/admin` looks like before plus tab bar; `/admin?tab=emram` shows the placeholder; logged out, both URLs show only the login form |
| 6 | Build `emram-tab.tsx` (sections A–D) | looks right at 1280 px and 375 px width |
| 7 | `/privacy` sentence | text present |
| 8 | Docs (section 8), then final checks (section 11) | checklist ticked |
| 9 | *Optional stretch* (section 12) | only if time remains and the team agrees |

### Unit-test cases (vitest, files next to the code; Vitest is configured for `src/**/*.test.ts`)

Build a tiny helper in the test: `person(workplaceId, scores)` and `group(workplaceId, spec)` that creates many `LatestResult` from a list like `[["basic", 5], ["below_basic", 5]]` giving all five areas the same level.

`evaluate.test.ts`:
1. `reachedPct`: 10 people, 4 `below_basic`, 3 `basic`, 3 `intermediate` in area 1 → `{basic: 60, intermediate: 30, advanced: 0}`; rounding: 1 of 8 at intermediate → 13 (`Math.round(12.5)`).
2. An area measured for fewer than 5 people is absent from `reachedPct` (build 10 people but give area 3 a score to only 4 of them).
3. `evaluateStage`: 5 people all `below_basic` → stage 0, `nextStage` 1, gaps list all five areas for `basic`, `currentPct` 0, `targetPct` 50.
4. Boundary: exactly 50 % at basic in every area → stage 1 (≥, not >); 49 % → stage 0. (Use 100 people or choose counts that give exactly those rounded values.)
5. Cumulative gating with injected `stages` (a custom, deliberately non-monotone list): `[0 (none), 1 (basic ≥ 50), 2 (advanced ≥ 100), 3 (basic ≥ 50)]`. Group: everyone at `basic`. Stage 3's criterion is met, but stage 2's (everyone advanced) is not → the result must be **stage 1**, with `nextStage` 2. This proves a higher stage is never granted past an unmet lower one.
6. Unmeasured area blocks progress: all areas strong except area 5 has no scores → stage stays at the last stage not needing area 5 (here stage 0, since every criterion covers all five areas) and the gap for area 5 has `currentPct: null`.
7. Gaps sorted by shortfall descending, ties by area id; stage 7 reached → `nextStage: null`, `gaps: []`.
8. `weakestPct`: min across areas; `null` if any area unmeasured.
9. `summarizeReadiness`: workplace with 0 results → `no_data`; with 4 → `suppressed`; with 5 → `ok`.
10. **Hospital pooling excludes hidden workplaces**: workplace A (10 people, all advanced) + workplace B (4 people, all below_basic) → hospital stage equals the stage of A alone (B must not drag it down), `hiddenWorkplaces` = 1.
11. **Privacy shape**: `JSON.stringify(summarizeReadiness(...))` contains no key `respondents`, `participantId` or `count`; every `ok` row has only the keys `id,name,status,weakest,stage,nextStage,gaps`.
12. `distribution` has length 8 and sums to the number of `ok` workplaces.

`describe.test.ts`: `criterionCs` for basic 75 → „aspoň 75 % lidí na úrovni „Základní“ nebo vyšší“; `stageRuleCs` for stage 7 joins two criteria with „ a “; `stageRuleCs(STAGES[0])` mentions 5 (`MIN_GROUP_SIZE`); `gapCs` for `currentPct: null` says „zatím málo odpovědí“; labels come from `AREA_LEVEL_LABEL_CS` (assert by importing it, not by retyping).

`demo-data.test.ts`:
- `assignLevels(12, base, rng)` returns 12 items with counts 4/5/3/0 and is deterministic for the same seed; the INT area-4 override gives 5/4/2/1.
- Build `LatestResult[]` from `DEMO_PROFILES` (same way the seed does, using a `rng(42)`-like function copied into the test) → `summarizeReadiness` gives each workplace its `expectedStage`; `RAD` is `suppressed`; hospital `evaluation.stage === 2` and `distribution` equals `[1,1,1,1,1,1,1,0]`.
- Also assert `scoreAreas(answersForLevel(a, L).map(...))` returns exactly `L` for all 4 levels (proves the seed's answer rows are consistent with scoring).

## 10. Scope cuts (log them in the decision note; they are pitch material)

| Cut | Reason |
|---|---|
| Stage per DigComp area | Five stages per workplace is noise; "weakest area decides" plus the gap list already says which area. |
| Coverage criterion (% of staff who took part) | Needs a headcount per workplace. The hospital must provide it; also a new stored field needs a purpose note. Ask the mentor (O3). |
| Readiness pulse (ADKAR attitude, involvement) as a stage criterion | The pulse is not built yet and attitude must be optional and explicit-only. When it exists, add a second criterion kind next to `Criterion` and a new section in the tab; the pure `evaluate.ts` design allows it. |
| Editable thresholds in the UI | Thresholds are a policy decision; one config file is enough and safer. |
| CSV/PDF export, per-person drill-down | Per-person view is forbidden; export adds risk without demo value. |
| Trend per workplace | Week-to-week change in a group of 5–6 can be traced to one new respondent. Only the optional hospital-wide monthly trend (section 12) is allowed. |
| Chart library | No third-party dependencies (CLAUDE.md, NIS2). HTML/CSS is enough. |

## 11. Final verification checklist (run before the last commit)

From `web/`:
- [ ] `npm run db:seed && npm test && npx tsc --noEmit && npm run lint && npm run build` all pass.
- [ ] `npm run dev`, open `/admin`, log in with `digitalready`. Tab 1 is unchanged (stats, workplace table with RAD suppressed, codes form works).
- [ ] `/admin?tab=emram`: hospital stage 2, ladder with "Nyní" on stage 2, distribution one workplace on each of stages 0–6, workplace table sorted ascending by stage, INT shows **Bezpečnost** as its biggest gap, RAD shows "Méně než 5 odpovědí, skryto", no respondent counts anywhere on the tab.
- [ ] Logged out: `/admin?tab=emram` shows only the login form (no data).
- [ ] `/admin?tab=nonsense` falls back to tab 1.
- [ ] Keyboard only: Tab reaches both tab links, the "Jak se stupeň počítá" summary (Enter/Space toggles it), the logout button; focus outline visible.
- [ ] Width 375 px: no horizontal page scroll (the table scrolls inside its box); tab links wrap; touch targets ≥ 44 px.
- [ ] Screen-reader sanity: tab links expose "current page"; tables have a caption and `th scope`; the ladder is an ordered list with the current item marked; bars are `aria-hidden` and the count is real text.
- [ ] Grep the tab for forbidden words: `grep -n -i "špatně\|selhal\|nejhorší" web/src/app/admin/emram-tab.tsx web/src/lib/emram/*.ts` returns nothing.
- [ ] No new dependency in `web/package.json`; no `schema.prisma` or migration change (`git diff --stat` confirms).
- [ ] Docs from section 8 are in the commit(s); `docs/challenge.md ## How to run` still works from a fresh clone.

Then run `/judge admin EMRAM tab` at the next checkpoint and work through its action items.

## 12. Optional stretch: hospital-wide trend (only if time remains)

EMRAM tracks a hospital's progress over time; the brief wants "sledovat posun v čase". A trend of the **hospital-wide stage by month**:
- Pure function `hospitalStageHistory(attempts, workplaces, months)` in `evaluate.ts`: for each month-end cutoff, take each person's latest attempt **finished on or before the cutoff**, then run `summarizeReadiness(...).hospital` (visible workplaces only). Output only `{ monthLabel, stage }[]`, and `null` stage when no workplace is visible at that cutoff.
- **Monthly buckets, hospital-wide only, no per-workplace trend** (differencing risk, section 10). Needs the query to also return `finishedAt` (do not return it per person to the UI).
- The seed needs back-dated earlier attempts for a share of the synthetic people (e.g. 40 % got an earlier attempt 1–2 months ago with levels one step lower) so the line goes up. Keep `finishedAt` deterministic.
- UI: a small `<ol>` of months with `Stupeň {n}` (text, not just a graph). Add a unit test: a person who retakes and improves moves the later month's stage up, the earlier month is unchanged.
- Write a second decision note if you do this.

## 13. Open questions for the team (do not block on them; use the defaults above)

- **O1 Thresholds.** The 50/75/90 and 25/50/75/90 + 20 % numbers are our proposal. Ask the mentor whether FN Brno has its own targets (e.g. from existing NIS readiness work).
- **O2 Naming.** "Stupně připravenosti" in the UI; "inspirováno modelem EMRAM" only in the intro. Confirm with Filip (trademark and regulatory review) before the pitch.
- **O3 Headcount.** Does FN Brno give us staff numbers per workplace? Only then can we add a "participation" criterion (new stored field needs a purpose note).
- **O4 Real engine.** When the adaptive engine from `plans/tests/` is wired to the database, `Answer.level` must keep the values `basic | intermediate | advanced` (or `scoreAreas` must map the engine's levels). A stored "highly advanced" level would be ranked below `below_basic` by `levelRank` and silently ignored. Re-run this tab's tests after that wiring.

## Sources

- HIMSS, [Electronic Medical Record Adoption Model (EMRAM)](https://www.himss.org/what-we-do-solutions/maturity-models-emram) and the [EMRAM criteria PDF](https://himss.org/sites/hde/files/2022-01/emram-criteria.pdf): eight stages 0–7, stage 1 = ancillary systems in place, a stage requires all lower stages, 2018 revision added a cybersecurity focus. The stage-by-stage content of the middle stages should be checked in the official PDF before anyone quotes it on stage; we deliberately do not copy it.
- [Becker's: HIMSS Analytics unveils 2018 EMR adoption model criteria](https://beckershospitalreview.com/healthcare-information-technology/himss-analytics-unveils-2018-emr-adoption-model-criteria.html).
- In-repo: `docs/notes/2026-11-27-2320-filip-regulatory-and-guidance-sources.md` (ADKAR, PMI change readiness, JA HEROES, EU law), `docs/reference/digcomp-3.0.md`.
