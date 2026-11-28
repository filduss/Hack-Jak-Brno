# Plan: separate phone and computer results

Self-contained task brief. Read the root `CLAUDE.md` first (privacy rules, UI principles, documentation system). This plan does not repeat all of it. All paths below are relative to `web/` unless they start with `docs/` or `plans/`.

## Goal
People take the test either on a computer or on a phone. The run picks its layout once at the start (`useRunLayout` in `src/assessment/shell/layout-mode.ts`, type `Layout = "desktop" | "mobile"` in `src/assessment/test-types.ts`). Each of the 20 tests has a desktop version and a mobile version, and they are different tasks. Today both kinds of run are stored the same way and mixed together in admin.

After this change:
1. Every finished attempt records which layout it ran on (`Attempt.device`).
2. The admin shows **no mixed results**. Every survey round has two parts, **Počítač** and **Telefon**, and each part is aggregated and privacy-suppressed on its own.

## Decisions (already made, do not reopen)
- **D1 Field.** `Attempt.device String @default("desktop")`, with the values `"desktop"` and `"mobile"`, the same strings as `Layout`. It goes on the attempt, not the participant, because one person can retake on another device. The default only covers rows from before the field existed. Every new attempt gets its value when it is submitted.
- **D2 Who decides.** The runner sends the layout the run actually used. The server accepts only the two values and rejects anything else with the usual "could not save" error.
- **D3 No combined results in admin.** Ended-round results, the overview trend, the readiness stages and the PDF are always for one part. Reasons: the desktop and mobile versions are different tasks, so a mixed share compares unlike things. Also, a total next to a suppressed part would let someone work out the small part by subtraction.
- **D4 Counting.** Within a part, each person counts once, with their latest finished attempt *on that device*. A person who did both counts once in each part. In practice the query filters by `device` before `latestPerParticipant`, so that helper does not change.
- **D5 These stay round-wide (not split):** the "finished so far" count of a running round, "Potřebují osobní úvod" (Level 0 happens before the attempt and has no device), the questionnaire (`Feedback`) and mentor volunteers (`MentorVolunteer`). **Do not add `device` to `Feedback` or `MentorVolunteer`.** They are unlinked on purpose, and another attribute would only make them easier to link.
- **D6 UI.** A two-option switch, **Počítač | Telefon**, uses the `?device=mobile` search parameter (no parameter = desktop). It appears on the round page (ended rounds only), on the overview `/admin` and on `/admin/stages`. A switch keeps the page calm and keeps "one heading, one main action". Two stacked copies of every section would double a long page.
- **D7 Privacy.** `MIN_GROUP_SIZE` applies to each part separately: round level, workplace level and per-task counts. The existing functions do this already once they get filtered input. The switch may show a part's head count only when it is ≥ `MIN_GROUP_SIZE`; otherwise it shows "méně než 5".
- **D8 Participant results.** "zlepšení od minula" on `/results` compares only with the previous finished attempt on the **same device**. A phone run is not compared with a computer run.

## Rules that apply (from CLAUDE.md)
- A new stored field needs a decision note, a row in the `/privacy` data map, and a `CONSENT_VERSION` bump (Step 8).
- Aggregates only. Never a per-person view. Keep every "skryto" message.
- Colours only from tokens in `src/app/globals.css`, building blocks from `src/components/ui.tsx`, touch targets ≥ 44 px (`min-h-11`), plain Czech with formal "vy".
- No new dependencies.
- Prettier at 120 columns: `npx prettier --print-width 120 --write <files>`. A bare `prettier --write` reformats at 80, so don't run it that way.
- **Do not deploy** (no `vercel` commands) and do not run `npm run db:seed:prod`.

---

## Step 1: database
`prisma/schema.prisma`, model `Attempt`, after `role`:

```prisma
  // Layout the run used: "desktop" | "mobile" (src/lib/devices.ts). Each test has a different
  // desktop and mobile version, so admin aggregates the two separately and never mixes them.
  // Decided by the screen size when the run starts (viewport, not the user agent).
  // Default only for attempts from before this field existed.
  device        String      @default("desktop")
```

Add `@@index([device])` next to the other indexes. Then, from `web/`:

```bash
npm run db:migrate -- --name attempt_device
```

This creates `prisma/migrations/<ts>_attempt_device/`, regenerates the client and updates `prisma/schema.postgres.prisma` (through `postinstall`/`db:schema`; if it doesn't, run `npm run db:schema`). Postgres has no migration history: the next manual deploy runs `prisma db push`, which adds the column with its default and loses no data. Nothing else to do for production.

## Step 2: shared constants, `src/lib/devices.ts` (new)
Modelled on `src/lib/roles.ts`:

```ts
// Which layout an attempt ran on. Same values as the run Layout (src/assessment/test-types.ts).
import type { Layout } from "@/assessment/test-types";

export type Device = Layout;
export const DEVICES: readonly Device[] = ["desktop", "mobile"];
export const DEVICE_LABEL_CS: Record<Device, string> = { desktop: "Počítač", mobile: "Telefon" };
/** "na počítači" / "na telefonu", for sentences. */
export const DEVICE_ON_CS: Record<Device, string> = { desktop: "na počítači", mobile: "na telefonu" };

export function isDevice(v: unknown): v is Device {
  return v === "desktop" || v === "mobile";
}

/** From a search param (string | string[] | undefined). Anything else falls back to desktop. */
export function parseDevice(v: unknown): Device {
  const first = Array.isArray(v) ? v[0] : v;
  return isDevice(first) ? first : "desktop";
}
```

Add `src/lib/devices.test.ts` (vitest; copy the style of `roles.test.ts`): `parseDevice("mobile")`, `parseDevice(["mobile"])`, `parseDevice(undefined)`, `parseDevice("tablet")` → desktop. Also `isDevice`.

## Step 3: submission
**`src/app/assessment/runner.tsx`, `save`:** send the layout as a second argument:
```ts
const r = await submitAssessment(results.map(...same as now...), layout);
```
`layout` is already in scope and non-null at this point.

**`src/app/actions.ts`, `submitAssessment`:** add a parameter `device: string`. Right after the role check:
```ts
if (!isDevice(device)) return { error: "Odpovědi se nepodařilo uložit. Zkuste to prosím znovu." };
```
In the transaction: `prisma.attempt.update({ where: { id: attemptId }, data: { finishedAt: new Date(), device } })`. Update the comment at the top of `runner.tsx` ("only test id, outcome and duration go to the server") so it mentions the layout too.

Check that nothing else calls `submitAssessment` (`grep -rn submitAssessment src`), for example the dev sandbox. Fix any caller.

## Step 4: queries, `src/lib/round-results.ts`
Add a `device: Device` parameter to the functions that read results, and filter on it:

| Function | Change |
|---|---|
| `latestAttempts(roundId)` | `(roundId, device)`; `where: { finishedAt: { not: null }, device, participant: { roundId } }` |
| `latestResults(roundId)` | `(roundId, device)`, passes it on |
| `roundSummary(roundId)` | `(roundId, device)` |
| `roundResults(roundId)` | `(roundId, device)`. `level0NotPassed` stays round-wide (D5), so keep its query unchanged. |
| `roundReadiness(roundId)` | `(roundId, device)` |
| `completedCount`, `roundFeedback`, `roundMentors`, `listRounds` | **unchanged** (D5) |

Add one helper for the switch labels:
```ts
/** Finished people per part of an ended round; null when below MIN_GROUP_SIZE (the exact small count is not shown). */
export async function partSizes(roundId: string): Promise<Record<Device, number | null>> { ... }
```
It uses `roundSummary(roundId, d)` for both devices and returns `respondents` when not suppressed, else `null`.

Then run `npx tsc --noEmit`. Every caller that now fails to compile is a place to fix in Steps 5–7.

## Step 5: switch component, `src/app/admin/parts.tsx`
Add a server component, styled like the round pills in `src/app/admin/stages/page.tsx` (`min-h-11`, `rounded-xl`, active = `border-accent bg-accent-soft font-semibold text-ink`, other = `border-line text-ink-muted hover:text-ink`, `aria-current="page"` on the active one):

```tsx
/** Počítač | Telefon. Links keep the other search params. `sizes`: optional head counts (null = below MIN_GROUP_SIZE). */
export function DeviceSwitch({ active, path, params = {}, sizes }: {
  active: Device;
  path: string;                       // e.g. `/admin/rounds/${id}`
  params?: Record<string, string>;    // e.g. { round: id } on /admin/stages
  sizes?: Record<Device, number | null>;
}) { ... }
```
- `<nav aria-label="Zařízení" className="no-print mt-6 flex flex-wrap gap-2">`, one `Link` per `DEVICES` entry. The href is `path` + `?` + `URLSearchParams({ ...params, ...(d === "mobile" ? { device: "mobile" } : {}) })`. Leave out the `?` when the params are empty.
- Label: `DEVICE_LABEL_CS[d]`. When `sizes` is given, add a muted second part: `· 24 lidí` (use `countCs` from the same file for the plural) or `· méně než ${MIN_GROUP_SIZE}` when null.
- Below the nav, one muted line: "Na počítači a na telefonu jsou úkoly jinak uspořádané, proto výsledky ukazujeme zvlášť."
- For print: the nav is hidden, so print headers must name the part (Step 6).

## Step 6: admin pages

### 6a Round page, `src/app/admin/rounds/[id]/page.tsx`
- `RoundPage` passes `searchParams` too. In `RoundTab`: `const device = parseDevice((await searchParams).device);`.
- Planned and running rounds: **unchanged** (code, total count, end button).
- Ended rounds, in this order:
  1. `<DeviceSwitch active={device} path={`/admin/rounds/${round.id}`} sizes={await partSizes(round.id)} />`
  2. `<EndedResults round={round} older={older} device={device} />`
  3. `<FollowupResults roundId={round.id} />`, which stays round-wide. Add one muted sentence at the top of that section: "Dotazník je společný pro počítač i telefon." (in `src/app/admin/followup-parts.tsx`, or pass it as a prop).
- `EndedResults` gets `device`:
  - `roundResults(round.id, device)`; for the "before" comparison, `roundSummary(r.id, device)`, meaning the nearest older round whose **same part** is visible.
  - Suppressed card text: "{DEVICE_LABEL_CS[device]}: průzkum {DEVICE_ON_CS[device]} dokončilo méně než {MIN_GROUP_SIZE} lidí." The second line stays the same. Add a link to the other part (`DeviceSwitch` is already above, so a sentence is enough: "Podívejte se na druhou část nahoře.").
  - Stats: label "Dokončená posouzení {DEVICE_ON_CS[device]}". The Level 0 stat gets the note "za celý průzkum, neprošli úvodním vyzkoušením s myší".
  - `buildFocus` still gets `level0NotPassed` (round-wide; the same advice in both parts is fine).
  - The "Stupně připravenosti tohoto průzkumu ›" link appends `&device=mobile` when the device is mobile.
- Print header block (the `hidden … print:flex` div): add the part, e.g. "Část: Telefon".
- Export buttons: pass `device` to `RoundExportActions` (Step 7).
- The delete-confirmation text keeps the total `done`. That is fine: it is the admin's own action and the same number the running round showed.

### 6b Overview, `src/app/admin/page.tsx`
- Add `searchParams` to `AdminPage` → `Overview`, `const device = parseDevice(...)`.
- `roundSummary(r.id, device)` for ended rounds. The running-rounds links and their counts stay unchanged (round-wide).
- Put `<DeviceSwitch active={device} path="/admin" />` under the lead paragraph, shown only when `ended.length > 0`. No sizes here.
- Text: the "Dokončená posouzení" stat note becomes "ve všech ukončených průzkumech, {DEVICE_ON_CS[device]}". Section intro: "Nejnovější průzkum: {name}, {DEVICE_ON_CS[device]}."
- Empty-trend card: "Průzkum musí {DEVICE_ON_CS[device]} dokončit aspoň {MIN_GROUP_SIZE} lidí…"

### 6c Stages, `src/app/admin/stages/page.tsx`
- Read `device` from `searchParams` (it already reads `round`).
- The round pills keep the device: `href={`/admin/stages?round=${r.id}${device === "mobile" ? "&device=mobile" : ""}`}`.
- Add `<DeviceSwitch active={device} path="/admin/stages" params={{ round: round.id }} sizes={await partSizes(round.id)} />` under the round pills.
- `Readiness` gets `device` → `roundReadiness(roundId, device)`. Suppressed text as in 6a.
- Lead: "Průzkum {name} · {period} · {DEVICE_LABEL_CS[device]}".
- Check `src/app/admin/emram-tab.tsx` for sentences that say "celý průzkum" / "všichni". Where they talk about respondents, they now mean one part. Adjust the wording only if it becomes wrong.

### 6d Anything else
`grep -rn "roundSummary\|roundResults\|roundReadiness" src` must show no call without a device. `src/app/admin/admin-nav.tsx` links stay as they are (no param = desktop).

## Step 7: PDF export
- `src/app/admin/rounds/[id]/pdf/route.ts`: `const device = parseDevice(request.nextUrl.searchParams.get("device") ?? undefined);` → `generateRoundPdfById(id, device)`. File name: `roundPdfFilenames(generated.round.name, device)`.
- `src/lib/pdf/filenames.ts`: add the optional `device` parameter and append `-pocitac` / `-telefon` to the slug when it is given (both ascii and utf8 names; for utf8 use `-počítač` / `-telefon`). Update its test if one exists.
- `src/lib/pdf/round-pdf.ts`, `generateRoundPdfById(roundId, device)`: pass `device` to `roundResults`, `roundReadiness` and `roundSummary` (the "before" loop). `completedCount`, `roundFeedback` and `roundMentors` stay as they are. Add `device: Device` and `deviceLabel: string` to the ended-round payload (`buildEndedRoundPayload`) and add `deviceLabel` to the report's title/subtitle in `round-report.typ` (find where the round name is printed, and add "· Část: Telefon" next to it). Running-round PDFs are unchanged.
- `src/app/admin/rounds/[id]/export-actions.tsx`: take a `device` prop and append `device=mobile` to the PDF URLs when needed. Look at how it builds `?download=1` and keep that.
- `src/lib/pdf/round-pdf.test.ts`: add `device`/`deviceLabel` to the fixtures and assert the label lands in the payload.

## Step 8: participant results (D8), privacy, docs
- `src/lib/session.ts`: add `device: true` to the attempt `select` (line ~51).
- `src/app/results/page.tsx` (line ~47): pick `previous` as the newest **other** finished attempt with `device === latest.device`, instead of simply the second one:
  ```ts
  const [latest] = participant.finishedAttempts;
  const previous = participant.finishedAttempts.slice(1).find((a) => a.device === latest.device);
  ```
- `src/app/privacy/page.tsx`:
  - In the "what we store" paragraph (line ~39), after the workplace and position group: "…a zda jste posouzení dělali na počítači, nebo na telefonu (poznáme to podle velikosti obrazovky, nic dalšího o zařízení neukládáme)…"
  - In the "who sees what" paragraph (line ~55), add one sentence: "Výsledky z počítače a z telefonu vedení vidí zvlášť, protože úkoly jsou na nich jinak uspořádané."
  - Data map: extend the first row to `what: "Pracoviště, skupina pozic a typ zařízení (počítač / telefon)"`, `why: "Souhrny za pracoviště a zvlášť za počítač a telefon, znění úloh"`.
- `src/lib/consent.ts`: bump `CONSENT_VERSION` (now `2026-11-28.4`) to the next value, e.g. `2026-11-28.5`, or `<today>.1` on another day.
- **Decision note** `docs/notes/<date +%Y-%m-%d-%H%M>-<author>-device-split.md` (note template from CLAUDE.md, Type: decision). Cover: why a field is needed (different task versions), why it sits on the attempt, the viewport rather than the user agent (data minimisation: two values, no fingerprint), D3 no mixed results (subtraction risk + unlike tasks), D5 why Feedback/Mentor stay unsplit, D8. Pitch angle: "Phone and PC are measured as what they are: two different tasks, two separate pictures."
- `docs/challenge.md` → "Demo flow": add one clause where the admin is described: "results are shown separately for computer and phone (switch Počítač | Telefon)".
- `web/README.md`, if it documents the schema or seed: one line about the field and the seeded phone groups.

## Step 9: synthetic demo data, `prisma/seed.ts`
The demo must show both parts, including one suppressed workplace on the phone side.
- Add `device?: Device` to `type Group` (default `"desktop"`). Pass `device: group.device ?? "desktop"` in `attempts.create`.
- Use a **separate random stream** for phone groups: `const mobileRandom = rng(123);`. Phone groups use it for `levelsForGroup` and `pickRole`, so the existing desktop data and stages stay exactly as before (the same pattern as `followupRandom`).
- Append phone groups to each ended round (not to the running DEMO round, so its count stays simple), e.g.:
  `{ workplace: "LUZ", people: 7, behind: 30, device: "mobile" }, { workplace: "SAL", people: 5, behind: 30, device: "mobile" }, { workplace: "BO", people: 2, behind: 30, device: "mobile" }`.
  BO stays below `MIN_GROUP_SIZE` to show suppression. In older rounds use a higher `behind` so the phone trend also improves.
- Phone groups also call `seedFollowup` as now (questionnaire rows stay round-wide).
- Check `src/lib/emram/demo-data.test.ts` still passes. It tests the profiles, not the seed, but verify.

## Step 10: verify
From `web/`:
```bash
npm run db:reset          # migrations + seed on local SQLite
npx tsc --noEmit
npm run lint
npm test
npm run dev
```
Then in the browser (admin password `digitalready`):
1. `/admin`: the switch is visible. Počítač shows the same trend as before this change (the desktop seed is unchanged). Telefon shows its own trend.
2. Open the newest ended round. Switch labels show counts. On Telefon, workplace BO shows as hidden, Feedback/mentors appear once below the part, the print preview (Ctrl+P) names the part, and the PDF download file name ends in `-telefon`.
3. `/admin/stages`: switching rounds keeps the device; switching the device keeps the round.
4. Take the test with code `DEMO` once in a desktop window and once with DevTools device emulation at 390 px (start a fresh run; layout is decided at start). Check the stored values:
   `sqlite3 dev.db "select device, finishedAt from Attempt order by startedAt desc limit 2;"` → `mobile` and `desktop`.
5. On `/results` after the phone run, "zlepšení od minula" is not compared with the computer run.
6. 390 px wide admin: the switch wraps, with no sideways scroll.

## Step 11: finish
- Progress entry `docs/progress/<date>-<author>-device-split.md` (template in CLAUDE.md), area backend + frontend. Under Next, say "deploy manually to apply the new column (db push), no reseed needed unless the team wants phone demo data live".
- Commit in small steps, docs together with the code they describe, e.g. `db: attempt device field`, `admin: separate computer and phone results`, `pdf: report per device`, `seed: phone demo groups`. Do not push or deploy unless the teammate asks.

## Out of scope
- Tablet as a third value (tablets fall into one of the two layouts by screen size).
- Comparing a person's phone and computer results with each other.
- Showing device in the admin test lab (`/admin/tests`), which has no results.
