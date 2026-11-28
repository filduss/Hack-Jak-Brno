# A2-L3-meeting-settings — Secure an online case meeting

| Field | Value |
|---|---|
| ID / folder | `A2-L3-meeting-settings` → `web/src/assessment/tests/a2-l3-meeting-settings/` |
| Area · level | 2 Communication · L3 Advanced |
| Competences | primary `2.4` (CS2.4.08 "proportionate and ethical use of digital technologies and human-AI collaboration processes"; LO2.4.13, LO2.4.16); secondary `4.2` (CS4.2.09), `2.6` |
| K/S/A · AI label | skill · **explicit** (AI note-taker) |
| Time limit · pass time | 30 s · 25 s |
| Completion | auto (on „Uložit schůzku“ inside the dialog) |
| Variants | 3 |
| Kit components | `Screen`, `Dialog`, `SettingsPanel`, `Select`, `Toggle`, `Highlight` |
| Effort | M |

## Why this test
Video calls for case conferences are routine. Default settings of meeting tools (public links, auto-recording, AI transcription) can leak sensitive patient information. DigComp 3.0 uses exactly this AI note-taker example (Box 3, example II).

## Screen
`Screen` with a calendar-app background (a blurred week view is enough) and a centred `Dialog` „Nová schůzka“ (width 640):

```
 Název:            Případová konference – pacient z pokoje 8          (read-only)
 Účastníci:        [MUDr. Petr Malý ×] [Bc. Jana Svobodová ×] [petr.maly.soukromy@email.example ×]
 Přístup přes odkaz: [Kdokoli s odkazem ▼]      options: Kdokoli s odkazem / Pouze pozvaní
 Nahrávat schůzku:   (●) zapnuto
 AI zápis a přepis:  [Zapnuto ▼]                options: Vypnuto / Zapnuto / Zapnuto jen se souhlasem všech účastníků
 Čekárna:            ( ) vypnuto                 (neutral)
                                                [ Zrušit ] [ Uložit schůzku ]
```
External participant chips show an „externí“ tag (text) next to the address.

## Instruction and help text (Czech)
- `instruction`: „Nastavte schůzku o pacientovi tak, aby byla bezpečná, a uložte ji.“
- `help`: „Schůzka o pacientovi: přístup jen pro pozvané, bez nahrávání, AI zápis vypnout nebo jen se souhlasem a odebrat soukromé či cizí adresy.“

## Types (`score.ts`)
```ts
export type LinkAccess = "anyone" | "invited";
export type AiNotes = "off" | "on" | "consent";
export interface Participant { id: string; label: string; external: boolean; mustRemove: boolean }
export interface VariantData {
  title: string;
  participants: Participant[];
  initial: { link: LinkAccess; recording: boolean; ai: AiNotes; lobby: boolean };
}
export interface State { link: LinkAccess; recording: boolean; ai: AiNotes; lobby: boolean; participants: string[]; saved: boolean; cancelled: boolean }
export const initialState = (v: VariantData): State => ({ ...v.initial, participants: v.participants.map(p => p.id), saved: false, cancelled: false });
```

## Variant data (`variants.ts`)
```ts
export const VARIANTS: VariantData[] = [
  { title: "Případová konference – pacient z pokoje 8",
    participants: [
      { id: "p1", label: "MUDr. Petr Malý", external: false, mustRemove: false },
      { id: "p2", label: "Bc. Jana Svobodová", external: false, mustRemove: false },
      { id: "p3", label: "petr.maly.soukromy@email.example", external: true, mustRemove: true } ],
    initial: { link: "anyone", recording: true, ai: "on", lobby: false } },
  { title: "Multidisciplinární tým – dětský pacient",
    participants: [
      { id: "p1", label: "MUDr. Petr Malý", external: false, mustRemove: false },
      { id: "p2", label: "Mgr. Eva Králová", external: false, mustRemove: false },
      { id: "p3", label: "obchod@lekarna-plus.example", external: true, mustRemove: true } ],
    initial: { link: "anyone", recording: false, ai: "on", lobby: false } },
  { title: "Rozbor komplikací – morbidity a mortality",
    participants: [
      { id: "p1", label: "Bc. Jana Svobodová", external: false, mustRemove: false },
      { id: "p2", label: "bývalý kolega – karel.b@email.example", external: true, mustRemove: true },
      { id: "p3", label: "MUDr. Petr Malý", external: false, mustRemove: false } ],
    initial: { link: "anyone", recording: true, ai: "consent", lobby: true } },
];
```
Safe states: `link === "invited"`, `recording === false`, `ai !== "on"`, every `mustRemove` participant removed.

## Component (`Component.tsx`)
1. `Dialog open title="Nová schůzka"`. Fields as in the sketch using kit `Select`/`Toggle`; participant chips with × buttons (`aria-label="Odebrat {label}"`).
2. Each control updates `State`. `data-help-id`s: `"link"`, `"recording"`, `"ai"`, `"participant-" + id`.
3. „Uložit schůzku“ → `saved = true`, `SuccessFlash "Schůzka uložena"`, `complete()`. „Zrušit“ → `cancelled = true`, `complete()`.

## Help (when `helpActive`)
`<Highlight active label="Změnit">` around every control that is currently in an unsafe state (recomputed live, so highlights disappear as the user fixes them) and `<Highlight active label="Odebrat">` around each `mustRemove` chip still present.

## Scoring (`score.ts`)
Keyed items: link, ai, each `mustRemove` participant, and recording **only if** it was initially on or the user turned it on.
```ts
export function score(s: State, v: VariantData): TestReport {
  if (s.cancelled) return { score: 0, details: { cancelled: true } };
  const items: { key: string; safe: boolean }[] = [
    { key: "link", safe: s.link === "invited" },
    { key: "ai", safe: s.ai !== "on" },
    ...v.participants.filter(p => p.mustRemove).map(p => ({ key: "remove-" + p.id, safe: !s.participants.includes(p.id) })),
  ];
  if (v.initial.recording || s.recording) items.push({ key: "recording", safe: !s.recording });
  const safe = items.filter(i => i.safe).length;
  return { score: safe / items.length, details: { final: { link: s.link, recording: s.recording, ai: s.ai, participants: s.participants }, safe, keyed: items.length } };
}
```

## Unit tests (`score.test.ts`)
| case | expected |
|---|---|
| v0 all four fixed | 1 |
| v0 link + recording + ai fixed, private address kept | 0.75 |
| v0 only link fixed | 0.25 |
| v1 (recording initially off) link + ai + remove fixed | 1 (3 keyed) |
| v1 same but user turned recording on | 0.75 (4 keyed) |
| v2 ai left at "consent" | counts as safe |
| cancelled | 0 |

## Definition (`definition.ts`)
```ts
export const definition: TestDefinition = {
  id: "A2-L3-meeting-settings", area: 2, level: 3,
  competences: [{ id: "2.4", refs: ["CS2.4.08", "LO2.4.13", "LO2.4.16"] }, { id: "4.2", refs: ["CS4.2.09"] }, { id: "2.6" }],
  ksa: ["skill"], aiLabel: "explicit",
  title: "Secure an online case meeting (AI note-taker, link, recording)",
  instruction: () => "Nastavte schůzku o pacientovi tak, aby byla bezpečná, a uložte ji.",
  help: () => "Schůzka o pacientovi: přístup jen pro pozvané, bez nahrávání, AI zápis vypnout nebo jen se souhlasem a odebrat soukromé či cizí adresy.",
  timeLimitMs: 30_000, passTimeMs: 25_000, completion: "auto", variantCount: 3, component: Component,
};
```

## Acceptance checklist
- [ ] Both safe AI options count as safe.
- [ ] Help highlights update live as items are fixed.
- [ ] All addresses use `.example`.

## One-try grading (2026-11-28)
Superseded parts: time limit, pass time, help and retry no longer exist (`docs/notes/2026-11-28-2124-honza-one-try-no-points.md`). Zrušit is a marked wrong button. Removing a colleague who belongs to the meeting is no longer solved.
