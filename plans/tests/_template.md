# <ID> — <short English title>

| Field | Value |
|---|---|
| ID / folder | `A?-L?-slug` → `web/src/assessment/tests/a?-l?-slug/` |
| Area · level | ? · L? (Basic / Intermediate / Advanced / Highly advanced) |
| Competences | primary `?.?` (CS…, LO…); secondary `?.?` |
| K/S/A · AI label | skill · none / implicit / explicit |
| Time limit · pass time | 30 s · 20 s (justify if different) |
| Completion | auto (when …) / button |
| Variants | ≥ 3 |
| Kit components | … (names from `shared/mock-os-kit.md`) |
| Effort | S / M / L |

## Why this test
What real hospital situation it mimics and why it shows this competence at this level.

## Screen
ASCII sketch with frame coordinates of the main blocks (960×600).

## Instruction and help text (Czech)
- `instruction`: „…“ *(gloss)*
- `help`: „…“ *(gloss)*

## Types (`score.ts`)
```ts
export interface VariantData { ... }
export interface State { ... }
export function initialState(v: VariantData): State { ... }
```

## Variant data (`variants.ts`)
Every variant spelled out (all strings, ids, keyed answers).

## Component (`Component.tsx`)
1. JSX structure with kit components and their props.
2. Every handler: what it changes in `State`, when it calls `complete()`.
3. What `disabled` blocks.

## Help (when `helpActive`)
- Which elements get `<Highlight active={helpActive} label="…">`.
- `<HelpPointer active={helpActive} fromHelpId="…" toHelpId="…" />` pairs (add the `data-help-id`s).
- Anything that must NOT happen (never auto-solve).

## Scoring (`score.ts`)
Full TypeScript of `score(state, v)`.

## Unit tests (`score.test.ts`)
Table of inputs → expected score / critical.

## Definition (`definition.ts`)
The exact `TestDefinition` object.

## Edge cases

## Acceptance checklist
- [ ] …
- [ ] Help: bubble text correct, highlight/pointer visible, works with reduced motion; result shows `helpUsed: true` and never `pass`.
