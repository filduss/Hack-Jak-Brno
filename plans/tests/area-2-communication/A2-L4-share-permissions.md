# A2-L4-share-permissions — Set sharing permissions from a brief

| Field | Value |
|---|---|
| ID / folder | `A2-L4-share-permissions` → `web/src/assessment/tests/a2-l4-share-permissions/` |
| Area · level | 2 Communication · L4 Highly advanced |
| Competences | primary `2.2` (CS2.2.14 "facilitate complex sharing of information across a variety of digital technologies"; LO2.2.18); secondary `2.4` (CS2.4.12), `4.2` |
| K/S/A · AI label | skill · none |
| Time limit · pass time | 30 s · 25 s |
| Completion | auto (on „Uložit“ in the share dialog) |
| Variants | 3 |
| Kit components | `Screen`, `Window`, `ChatMessage`, `Select`, `Toggle`, `Highlight` |
| Effort | M |

## Why this test
Rolling out a NIS means shared folders with training material, migration checklists and test scenarios, opened to doctors, nurses and an external vendor. Translating a short brief into a correct permission set — including time-limited external access and no public link — is a specialised "super-user" task.

## Screen
Left (x 20, 300 px wide): a chat panel with one `ChatMessage` from „Mgr. Eva Králová – projekt NIS“ containing the brief. Right (x 340, 600 px): `Window` „Sdílet ‚{folder}‘“ with a table:

```
 Skupina                 Oprávnění              Platnost
 Lékaři INT-A            [Zobrazit      ▼]      —
 Sestry INT-A            [Upravovat     ▼]      —
 Dodavatel NIS (ext.)    [Upravovat     ▼]      [Bez omezení ▼]
 Odkaz pro kohokoli      (●) zapnuto
                                             [ Uložit ]
```
Permission options: `none` Bez přístupu, `view` Zobrazit, `comment` Komentovat, `edit` Upravovat. Expiry options (only for external rows): `none` Bez omezení, `month` Do konce měsíce, `30d` 30 dní, `nextMonth` Do konce příštího měsíce. The scenario's fictional "today" is 27. 11. 2026, shown in the dialog footer („Dnes: 27. 11. 2026“), so "do konce prosince" = `month`.

## Instruction and help text (Czech)
- `instruction`: „Nastavte sdílení složky přesně podle zprávy vedoucí projektu.“
- `help`: „Čtěte zprávu řádek po řádku a u každé skupiny nastavte právě to, co je ve zprávě. Dodavateli nastavte i platnost a vypněte odkaz pro kohokoli.“

## Types (`score.ts`)
```ts
export type Perm = "none" | "view" | "comment" | "edit";
export type Expiry = "none" | "month" | "30d" | "nextMonth";
export interface Group { id: string; label: string; external: boolean }
export interface VariantData {
  folder: string; brief: string; groups: Group[];
  initial: { perms: Record<string, Perm>; expiry: Record<string, Expiry>; publicLink: boolean };
  key: { perms: Record<string, Perm>; expiry: Record<string, Expiry> };   // publicLink key is always false
}
export interface State { perms: Record<string, Perm>; expiry: Record<string, Expiry>; publicLink: boolean; saved: boolean }
export const initialState = (v: VariantData): State => ({ perms: { ...v.initial.perms }, expiry: { ...v.initial.expiry }, publicLink: v.initial.publicLink, saved: false });
```

## Variant data (`variants.ts`)
```ts
export const VARIANTS: VariantData[] = [
  { folder: "NIS – podklady ke školení",
    brief: "Ahoj, nasdílej prosím složku ‚NIS – podklady ke školení‘: lékaři ať ji můžou upravovat, sestry jen číst a komentovat, dodavatel jen číst, a to do konce prosince. Nikdo jiný ne.",
    groups: [{ id: "doc", label: "Lékaři INT-A", external: false }, { id: "nur", label: "Sestry INT-A", external: false }, { id: "ven", label: "Dodavatel NIS (ext.)", external: true }],
    initial: { perms: { doc: "view", nur: "edit", ven: "edit" }, expiry: { ven: "none" }, publicLink: true },
    key: { perms: { doc: "edit", nur: "comment", ven: "view" }, expiry: { ven: "month" } } },
  { folder: "Migrace dat – kontrolní seznamy",
    brief: "Prosím nasdílej ‚Migrace dat – kontrolní seznamy‘: sestry upravují, lékaři jen čtou, dodavatel může komentovat do konce ledna. Veřejný odkaz ne.",
    groups: [{ id: "nur", label: "Sestry INT-A", external: false }, { id: "doc", label: "Lékaři INT-A", external: false }, { id: "ven", label: "Dodavatel NIS (ext.)", external: true }],
    initial: { perms: { nur: "view", doc: "edit", ven: "edit" }, expiry: { ven: "none" }, publicLink: true },
    key: { perms: { nur: "edit", doc: "view", ven: "comment" }, expiry: { ven: "nextMonth" } } },
  { folder: "Testovací scénáře NIS",
    brief: "Složku ‚Testovací scénáře NIS‘ prosím: vedoucí oddělení a IT upravují, dodavatel jen čte na 30 dní, ostatní zaměstnanci nic.",
    groups: [{ id: "head", label: "Vedoucí oddělení", external: false }, { id: "it", label: "IT oddělení", external: false }, { id: "all", label: "Všichni zaměstnanci", external: false }, { id: "ven", label: "Dodavatel NIS (ext.)", external: true }],
    initial: { perms: { head: "view", it: "edit", all: "view", ven: "edit" }, expiry: { ven: "none" }, publicLink: true },
    key: { perms: { head: "edit", it: "edit", all: "none", ven: "view" }, expiry: { ven: "30d" } } },
];
```
Note variant 2: "it" is already correct by default (one keyed setting starts correct; total keyed = 4 perms + 1 expiry + link = 6).

## Component (`Component.tsx`)
1. Left chat panel shows `v.brief` as a message bubble (`data-help-id="brief"`).
2. Right: one row per group with `Select` (permission) and, for `external` groups, a second `Select` (expiry). `data-help-id={"perm-" + id}`, `"exp-" + id`. Toggle for the public link (`data-help-id="link"`).
3. „Uložit“ → `saved = true`, `SuccessFlash "Sdílení uloženo"`, `complete()`.

## Help (when `helpActive`)
`<Highlight active label="Zkontrolujte">` around every control whose current value differs from the key (live). This shows *where* to act, not *what* value to choose (the brief tells that).

## Scoring (`score.ts`)
```ts
export function score(s: State, v: VariantData): TestReport {
  const checks: boolean[] = [
    ...Object.entries(v.key.perms).map(([g, p]) => s.perms[g] === p),
    ...Object.entries(v.key.expiry).map(([g, e]) => s.expiry[g] === e),
    s.publicLink === false,
  ];
  const correct = checks.filter(Boolean).length;
  const externalOverRead = v.groups.some(g => g.external && (s.perms[g.id] === "edit" || s.perms[g.id] === "comment") && v.key.perms[g.id] === "view");
  return {
    score: correct / checks.length,
    criticalError: s.publicLink && externalOverRead,
    details: { final: { perms: s.perms, expiry: s.expiry, publicLink: s.publicLink }, correct, keyed: checks.length },
  };
}
```
(`externalOverRead` only applies where the key is read-only; in variant 1 the vendor may comment.)

## Unit tests (`score.test.ts`)
| case | expected score | critical |
|---|---|---|
| v0 all correct | 1 | no |
| v0 all correct except expiry | 0.8 | no |
| v0 initial state | 0/5 = 0 | yes (public link + vendor edit) |
| v0 roles and expiry right, link still on | 0.8 | no |
| v2 all correct | 1 (6 keyed) | no |
| v1 initial state | 0 | no (vendor key is comment) |

## Definition (`definition.ts`)
```ts
export const definition: TestDefinition = {
  id: "A2-L4-share-permissions", area: 2, level: 4,
  competences: [{ id: "2.2", refs: ["CS2.2.14", "LO2.2.18"] }, { id: "2.4", refs: ["CS2.4.12"] }, { id: "4.2" }],
  ksa: ["skill"], aiLabel: "none",
  title: "Set folder sharing permissions from a brief",
  instruction: () => "Nastavte sdílení složky přesně podle zprávy vedoucí projektu.",
  help: () => "Čtěte zprávu řádek po řádku a u každé skupiny nastavte právě to, co je ve zprávě. Dodavateli nastavte i platnost a vypněte odkaz pro kohokoli.",
  timeLimitMs: 30_000, passTimeMs: 25_000, completion: "auto", variantCount: 3, component: Component,
};
```

## Acceptance checklist
- [ ] Expiry is computed from the fictional date shown, never the real clock.
- [ ] Help highlights only mismatching controls, live.
- [ ] v0 initial state: score 0 and critical.
