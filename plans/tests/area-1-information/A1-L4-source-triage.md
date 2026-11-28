# A1-L4-source-triage — Rank sources before a decision

> **Update 2026-11-28 20:50:** four sources with a strict, obvious order: Úřad (government page) > Wikipedie > Shrnutí od AI (no sources) > Příspěvek na sociální síti. Each card has a type label; everyday topics (leave, flu vaccination, phishing). Pairwise scoring over 4 tiers (6 pairs); solved only in the exact order. See `docs/notes/2026-11-28-2050-honza-general-content-copy-paste.md`. The rest of this sheet describes the earlier 5-card version.

| Field | Value |
|---|---|
| ID / folder | `A1-L4-source-triage` → `web/src/assessment/tests/a1-l4-source-triage/` |
| Area · level | 1 Information · L4 Highly advanced |
| Competences | primary `1.2` (CS1.2.19 "systematically assess… sources… to support complex decision-making", CS1.2.17; LO1.2.29); secondary `1.1` (CS1.1.13) |
| K/S/A · AI label | skill · **explicit** (one source is an unsourced AI chatbot answer) |
| Time limit · pass time | 30 s · **25 s** (five short cards) |
| Completion | button (frame's „Hotovo“) |
| Variants | 3 |
| Kit components | `Screen`, `BrowserWindow`, `DragDropProvider`/`Draggable`/`DropZone`, `Highlight` |
| Effort | M |

## Why this test
At the highest level, people prepare information that others act on (a ward procedure, a briefing for management). The skill is weighing sources: official and peer-reviewed vs. marketing, forums and AI answers without references.

## Screen
`BrowserWindow` (tab „Podklady pro poradu“). A vertical list of 5 cards (each 820×84 px, gap 8 px), each card:

```
 ┌───────────────────────────────────────────────────────────────────────┐
 │ 1.  🏛  Doporučený postup hygieny rukou                 [▲] [▼]      │
 │        Národní autorita veřejného zdraví · nzv.example · 2025          │
 │        „Dezinfekce rukou je preferovanou metodou…“                     │
 └───────────────────────────────────────────────────────────────────────┘
```
Position number on the left; ▲/▼ buttons on the right (`aria-label="Posunout výš/níž"`). Type icon: 🏛 official, 📚 study, 🏷 vendor, 🤖 AI, 💬 forum.

## Instruction and help text (Czech)
- `instruction`: „Připravujete podklady pro rozhodnutí vedení. Seřaďte zdroje od nejspolehlivějšího po nejméně spolehlivý.“
- `help`: „Nahoru patří oficiální doporučení a odborné studie, doprostřed materiály výrobce, dolů odpověď AI bez zdrojů a příspěvek z diskuse.“ *(Top: official guidance and peer-reviewed studies; middle: vendor material; bottom: AI answer without sources and a forum post.)*

## Types (`score.ts`)
```ts
export type Tier = 1 | 2 | 3;
export interface Card { id: string; icon: string; title: string; source: string; snippet: string; tier: Tier; isAi: boolean }
export interface VariantData { topic: string; cards: Card[]; initialOrder: string[] }   // initialOrder: tier pattern 3,2,3,1,1
export interface State { order: string[]; moves: number }
export const initialState = (v: VariantData): State => ({ order: [...v.initialOrder], moves: 0 });
```

## Variant data (`variants.ts`)
All publishers and URLs are invented (`.example`).

Variant 0 — topic „Přechod na nový dezinfekční gel na rukou“:
| id | icon | title | source | snippet | tier | isAi |
|---|---|---|---|---|---|---|
| A | 🏛 | Doporučený postup hygieny rukou | Národní autorita veřejného zdraví · nzv.example · 2025 | „Dezinfekce rukou přípravkem na bázi alkoholu je preferovanou metodou…“ | 1 | |
| B | 📚 | Systematický přehled: alkoholové dezinfekce v nemocnicích | Recenzovaný odborný časopis · 2024 | „Analýza 32 studií ukazuje srovnatelnou účinnost hlavních typů gelů…“ | 1 | |
| C | 🏷 | Nový gel UltraSan zabije 99,99 % mikrobů! | Výrobce UltraSan · ultrasan.example · 2026 | „Jediný gel, který doporučují nemocnice po celé Evropě!“ | 2 | |
| D | 🤖 | Odpověď AI chatbota | AI chatbot · bez uvedených zdrojů · 2026 | „Ano, UltraSan je nejlepší volba pro nemocnice a je nejúčinnější na trhu.“ | 3 | ✔ |
| E | 💬 | „U nás na oddělení to používáme a je to super“ | Diskusní fórum sester · 2019 | „Holky, zkoušely jste UltraSan? My jsme spokojené.“ | 3 | |
`initialOrder: ["E", "C", "D", "A", "B"]` (pattern 3,2,3,1,1).

Variant 1 — topic „Nákup nových antidekubitních matrací“:
| id | icon | title | source | snippet | tier | isAi |
|---|---|---|---|---|---|---|
| A | 🏛 | Doporučený postup prevence proleženin | Odborná společnost sester · osp.example · 2025 | „U pacientů s vysokým rizikem se doporučují matrace se střídavým tlakem…“ | 1 | |
| B | 📚 | Randomizovaná studie: typy matrací a výskyt proleženin | Recenzovaný odborný časopis · 2023 | „U 412 pacientů nebyl mezi dvěma typy matrací významný rozdíl…“ | 1 | |
| C | 🏷 | Pozvánka na webinář: matrace ComfortMax | Prodejce ComfortMax · comfortmax.example · 2026 | „Revoluční matrace, se kterou proleženiny zmizí!“ | 2 | |
| D | 🤖 | Odpověď AI chatbota | AI chatbot · bez uvedených zdrojů · 2026 | „Nejlepší matrace pro nemocnice je ComfortMax, sníží proleženiny o 90 %.“ | 3 | ✔ |
| E | 💬 | Příspěvek na sociální síti | Příbuzná pacienta · 2024 | „Mamince v nemocnici dali novou matraci a hned jí bylo líp!“ | 3 | |
`initialOrder: ["D", "C", "E", "B", "A"]` (AI first: an untouched order is also a critical error, intended).

Variant 2 — topic „Výběr softwaru pro plánování nočních služeb“:
| id | icon | title | source | snippet | tier | isAi |
|---|---|---|---|---|---|---|
| A | 🏛 | Nezávislé hodnocení plánovacích systémů ve zdravotnictví | Veřejná hodnotící agentura · hodnoceni.example · 2025 | „Srovnání 6 systémů podle bezpečnosti, nákladů a dopadu na únavu personálu…“ | 1 | |
| B | 📚 | Studie: plánování směn a únava sester | Recenzovaný odborný časopis · 2024 | „Pravidelné rozpisy snížily chybovost v nočních službách o 12 %…“ | 1 | |
| C | 🏷 | Případová studie: ShiftPro v nemocnici X | Dodavatel ShiftPro · shiftpro.example · 2026 | „Díky ShiftPro ušetřila nemocnice 30 % času vrchních sester.“ | 2 | |
| D | 🤖 | Odpověď AI chatbota | AI chatbot · bez uvedených zdrojů · 2026 | „ShiftPro je jednoznačně nejlepší a používá ho většina nemocnic.“ | 3 | ✔ |
| E | 💬 | Anonymní recenze | Recenzní web · 2022 | „5 hvězdiček, super appka, doporučuju.“ | 3 | |
`initialOrder: ["E", "C", "D", "B", "A"]`.

## Component (`Component.tsx`)
1. Render cards in `state.order`. Each card is both a `<Draggable id={card.id}>` and a `<DropZone id={card.id}>` (wrap the card's inner content in the Draggable, the outer row in the DropZone).
2. `onDrop(itemId, zoneId)`: move `itemId` to the index of `zoneId` (remove then insert); `moves++`.
3. ▲/▼ buttons swap with neighbour; `moves++`. Disabled at the ends.
4. Data-help-ids: `"card-" + id`.
5. Completion via the frame's „Hotovo“.

## Help (when `helpActive`)
- Show a small tier label badge on each card via `<Highlight active label={tierLabel}>`, where `tierLabel` is „nahoru“ for tier 1, „doprostřed“ for tier 2, „dolů“ for tier 3. This tells the user where each card belongs; they still have to move them.

## Scoring (`score.ts`)
```ts
export function score(s: State, v: VariantData): TestReport {
  const tier = (id: string) => v.cards.find(c => c.id === id)!.tier;
  let keyed = 0, correct = 0;
  for (let i = 0; i < s.order.length; i++)
    for (let j = i + 1; j < s.order.length; j++) {
      const a = tier(s.order[i]), b = tier(s.order[j]);
      if (a === b) continue;
      keyed++;
      if (a < b) correct++;
    }
  const aiCard = v.cards.find(c => c.isAi)!.id;
  return {
    score: keyed ? correct / keyed : 0,
    criticalError: s.order[0] === aiCard,
    details: { order: s.order, keyedPairsCorrect: correct, keyedPairs: keyed, aiPosition: s.order.indexOf(aiCard) + 1, moves: s.moves },
  };
}
```
With tiers 2/1/2 there are always 8 keyed pairs.

## Unit tests (`score.test.ts`)
| order (variant 0) | expected score | critical |
|---|---|---|
| A, B, C, D, E | 1 | no |
| B, A, C, E, D | 1 | no |
| A, C, B, D, E | 0.875 | no |
| C, A, B, D, E | 0.75 | no |
| E, C, D, A, B (initial) | 0.125 | no |
| D, A, B, C, E | 0.625 | yes |

## Definition (`definition.ts`)
```ts
export const definition: TestDefinition = {
  id: "A1-L4-source-triage", area: 1, level: 4,
  competences: [{ id: "1.2", refs: ["CS1.2.19", "CS1.2.17", "LO1.2.29"] }, { id: "1.1", refs: ["CS1.1.13"] }],
  ksa: ["skill"], aiLabel: "explicit",
  title: "Rank sources by reliability before a decision",
  instruction: () => "Připravujete podklady pro rozhodnutí vedení. Seřaďte zdroje od nejspolehlivějšího po nejméně spolehlivý.",
  help: () => "Nahoru patří oficiální doporučení a odborné studie, doprostřed materiály výrobce, dolů odpověď AI bez zdrojů a příspěvek z diskuse.",
  timeLimitMs: 30_000, passTimeMs: 25_000, completion: "button", variantCount: 3, component: Component,
};
```

## Acceptance checklist
- [ ] Reordering works by drag, pick & place, ▲/▼ and keyboard.
- [ ] Initial orders follow the 3-2-3-1-1 pattern.
- [ ] AI card on top → `criticalError` → fail.
- [ ] Help shows tier badges on all cards without moving anything.
