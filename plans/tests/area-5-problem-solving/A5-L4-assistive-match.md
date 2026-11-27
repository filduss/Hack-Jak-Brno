# A5-L4-assistive-match — Set up workstations for colleagues' needs

| Field | Value |
|---|---|
| ID / folder | `A5-L4-assistive-match` → `web/src/assessment/tests/a5-l4-assistive-match/` |
| Area · level | 5 Problem solving · L4 Highly advanced |
| Competences | primary `5.2` (CS5.2.12 "assess complex needs of individuals to identify and/or design tailored digital solutions"; LO5.2.16); secondary `5.4` (CS5.4.09), `1.2` |
| K/S/A · AI label | skill · **explicit** (AI translation / AI captions) |
| Time limit · pass time | 30 s · 25 s (three short profiles) |
| Completion | button (frame's „Hotovo“) |
| Variants | 3 |
| Kit components | `Screen`, `DragDropProvider`/`Draggable`/`DropZone`, `HelpPointer`, `Highlight` |
| Effort | M |

## Why this test
NIS "super-users" will help colleagues who struggle for very different reasons. The highly advanced skill is matching a person's specific need to the right tool, and knowing a tool's limits (e.g. AI translation of clinical text must be checked).

## Screen
Top (y 20–330): three profile cards side by side (each 290×300): avatar initials circle, name, the need quote, and a drop area „Nástroje (max. 2)“ listing assigned tools with × buttons. Bottom (y 360–580): tool palette with 7 tiles (icon + label, 2 rows).

## Instruction and help text (Czech)
- `instruction`: „Pomozte třem kolegům. Každému přiřaďte jeden nebo dva nástroje, které mu nejvíc pomohou, a klikněte Hotovo.“
- `help`: per variant (below).

## Types (`score.ts`)
```ts
export interface Tool { id: string; icon: string; label: string }
export interface Profile { id: string; initials: string; name: string; need: string; correct: string[]; wrong: string[] }
export interface VariantData { profiles: Profile[]; tools: Tool[]; help: string }
export interface State { assigned: Record<string, string[]> }    // profileId -> tool ids (max 2, oldest dropped first)
export const initialState = (v: VariantData): State => ({ assigned: Object.fromEntries(v.profiles.map(p => [p.id, []])) });
```

## Variant data (`variants.ts`)
Variant 0 — help: „Psaní jednou rukou → diktování nebo šablony. Druhý jazyk → překlad s kontrolou odborných termínů. Slabý zrak → čtečka obrazovky nebo lupa.“
| tool id | icon | label |
|---|---|---|
| dictation | 🎤 | Diktování (převod řeči na text) |
| templates | 🧩 | Textové šablony a zkratky |
| aiChecked | 🌐 | AI překlad s kontrolou odborných termínů |
| aiUnchecked | ⚡ | Automatický AI překlad všeho, bez kontroly |
| reader | 🔊 | Čtečka obrazovky (předčítání) |
| magnifier | 🔍 | Lupa / zvětšení obrazovky |
| dark | 🌙 | Tmavý režim |

| profile | name | need | correct | wrong |
|---|---|---|---|---|
| p1 | Sestra Hana | „Po úrazu pravé ruky píšu levou, pomalu.“ | dictation, templates | — |
| p2 | MUDr. Ahmed | „Čeština je můj druhý jazyk, dlouhé texty v NIS čtu pomalu.“ | aiChecked, reader | aiUnchecked |
| p3 | Pan Josef (archiv) | „Mám slabý zrak, ani zvětšené písmo nestačí.“ | reader, magnifier | — |

Variant 1 — help: „Sluch → automatické titulky. Dyslexie → předčítání nebo písmo pro dyslektiky. Třes rukou → větší cíle kliknutí nebo klávesové zkratky.“
Tools: `captions` 💬 Automatické titulky (AI) · `readAloud` 🔊 Předčítání textu · `dysFont` 🔤 Písmo pro dyslektiky a větší řádkování · `bigTargets` 🎯 Větší cíle kliknutí a pomalejší dvojklik · `shortcuts` ⌨ Klávesové zkratky · `louder` 📢 Hlasitější reproduktory · `dark` 🌙 Tmavý režim.
| profile | name | need | correct | wrong |
|---|---|---|---|---|
| p1 | Sestra Lenka | „Špatně slyším, školicí videa k NIS nemají titulky.“ | captions | readAloud |
| p2 | Pan Ondřej (sklad) | „Mám dyslexii, dlouhé texty mi trvají.“ | readAloud, dysFont | — |
| p3 | MUDr. Kovář | „Mám třes rukou, trefit malá tlačítka je těžké.“ | bigTargets, shortcuts | — |
(`louder` and `dark` are neutral.)

Variant 2 — help: „Barvoslepost → symboly místo barev nebo barevné filtry. Migréna z jasu → noční světlo nebo tmavý režim. Zahlcení oznámeními → režim Nerušit se souhrnem.“
Tools: `symbols` ✔ Symboly místo barev u příznaků · `cvdFilter` 🎨 Barevné filtry pro barvoslepost · `night` 🌅 Noční světlo a nižší jas · `dark` 🌙 Tmavý režim · `contrast` ◐ Vysoký kontrast · `dnd` 🔕 Režim Nerušit a souhrn oznámení · `allAlerts` 🔔 Všechna oznámení se zvukem.
| profile | name | need | correct | wrong |
|---|---|---|---|---|
| p1 | Sestra Petra | „Nerozeznám červenou a zelenou, a NIS tak značí výsledky.“ | symbols, cvdFilter | — |
| p2 | Pan Milan (ekonom) | „Z jasné obrazovky mě bolí hlava, mám migrény.“ | night, dark | contrast |
| p3 | Nová kolegyně Klára | „Je toho na mě moc, pořád mi něco pípá a bliká.“ | dnd | allAlerts |

## Component (`Component.tsx`)
1. `<DragDropProvider onDrop={(itemId, zoneId) => assign(zoneId, itemId.replace(/^tool:/, ""))}>`.
2. Palette tiles: `<Draggable id={"tool:" + t.id} data-help-id={"tool-" + t.id}>` — tiles are **copied**, never removed from the palette.
3. Profile drop areas: `<DropZone id={p.id} data-help-id={"profile-" + p.id}>`.
4. `assign(pid, tid)`: if already assigned to that profile, ignore; else push; if more than 2, drop the oldest (show a 300 ms shake on the profile card).
5. × on an assigned tool removes it.
6. Completion via the frame's „Hotovo“.

## Help (when `helpActive`)
- `<HelpPointer active fromHelpId={"tool-" + t} toHelpId={"profile-" + p} />` for the first profile (in display order) that has no correct tool yet, with `t` = its first correct tool. The pointer moves on as profiles get a correct tool.
- Highlight each profile's need text (`label="potřeba"`).

## Scoring (`score.ts`)
```ts
export function score(s: State, v: VariantData): TestReport {
  const per = v.profiles.map(p => {
    const a = s.assigned[p.id] ?? [];
    const good = a.some(t => p.correct.includes(t));
    const bad = a.some(t => p.wrong.includes(t));
    return good && !bad ? 1 : good && bad ? 0.5 : 0;
  });
  return { score: per.reduce((x, y) => x + y, 0) / v.profiles.length, details: { assigned: s.assigned, perProfile: per } };
}
```

## Unit tests (`score.test.ts`)
| assigned (variant 0) | expected |
|---|---|
| p1 dictation, p2 aiChecked, p3 magnifier | 1 |
| p1 dictation, p2 aiChecked, p3 — | 0.667 |
| p1 dictation, p2 aiChecked + aiUnchecked, p3 reader | 0.833 |
| p1 dark, p2 aiUnchecked, p3 dark | 0 |
| all empty | 0 |

## Definition (`definition.ts`)
```ts
export const definition: TestDefinition = {
  id: "A5-L4-assistive-match", area: 5, level: 4,
  competences: [{ id: "5.2", refs: ["CS5.2.12", "LO5.2.16"] }, { id: "5.4", refs: ["CS5.4.09"] }, { id: "1.2" }],
  ksa: ["skill"], aiLabel: "explicit",
  title: "Match assistive tools to colleagues' needs",
  instruction: () => "Pomozte třem kolegům. Každému přiřaďte jeden nebo dva nástroje, které mu nejvíc pomohou, a klikněte Hotovo.",
  help: (v) => VARIANTS[v].help,
  timeLimitMs: 30_000, passTimeMs: 25_000, completion: "button", variantCount: 3, component: Component,
};
```

## Acceptance checklist
- [ ] Copy-on-drag palette; max 2 per profile enforced (oldest dropped).
- [ ] Pick & place and keyboard assignment work.
- [ ] Profiles are written respectfully (review the Czech wording with someone from HR or the ward).
- [ ] Help pointer moves to the next profile without a correct tool.
