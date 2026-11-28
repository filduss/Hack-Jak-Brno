# A3-L3-mail-rule — Automate a routine with an e-mail rule

| Field | Value |
|---|---|
| ID / folder | `A3-L3-mail-rule` → `web/src/assessment/tests/a3-l3-mail-rule/` |
| Area · level | 3 Content creation · L3 Advanced |
| Competences | primary `3.4` (CS3.4.17 "identify and (partially or fully) automate routine tasks with programming tools…", CS3.4.11 logical operations; LO3.4.34); secondary `1.3` |
| K/S/A · AI label | skill · implicit |
| Time limit · pass time | 30 s · 25 s |
| Completion | auto (on „Uložit pravidlo“) |
| Variants | 3 |
| Kit components | `Screen`, `Window`, `MailList`, `Select`, `TextInput`, `Checkbox`, `Highlight` |
| Effort | M |

## Why this test
Computational thinking for non-programmers is mostly "if this, then that": building a rule, filter or automation. Automating the flagging of critical lab results is realistic and useful.

## Screen
`Window` „Pošta – Pravidla“ split vertically: top 230 px = inbox (`MailList`, 6 rows, columns Od / Předmět), bottom = rule builder:

```
 Když:  [Odesílatel ▼] [obsahuje ▼] [______________]          ← condition row 1
   a    [Předmět    ▼] [obsahuje ▼] [______________]          ← condition row 2
        [+ podmínka]                                           ← adds row 3 (max 3)
 Pak:   [ ] Označit barvou [červená ▼]
        [ ] Zobrazit upozornění
        [ ] Přesunout do složky [Laboratoř ▼]
        [ ] Smazat
 Náhled: Pravidlo zachytí 2 z 6 zpráv  (matching inbox rows get ✓ and a left bar)
                                                  [ Uložit pravidlo ]
```
Fields: `from` Odesílatel, `subject` Předmět, `body` Text zprávy. Operators: `contains` obsahuje, `equals` je přesně, `notContains` neobsahuje. Colours: červená, oranžová, zelená, modrá. Folders: Laboratoř, Transfuze, NIS, Archiv.

## Instruction and help text (Czech)
- `instruction`: per variant (below).
- `help`: per variant, e.g. v0: „Podmínka 1: Odesílatel obsahuje ‚laborator‘. Podmínka 2: Předmět obsahuje ‚KRITICKÁ HODNOTA‘. Pak zaškrtněte Označit barvou (červená) a Zobrazit upozornění. Náhled ukáže, které zprávy pravidlo zachytí.“

## Types (`score.ts`)
```ts
export type FieldKey = "from" | "subject" | "body";
export type Op = "contains" | "equals" | "notContains";
export interface Condition { field: FieldKey; op: Op; value: string }
export interface Msg { id: string; from: string; subject: string; body: string }
export interface Actions { flag: boolean; flagColor: "red" | "orange" | "green" | "blue"; alert: boolean; move: boolean; moveFolder: "lab" | "transfuze" | "nis" | "archiv"; del: boolean }
export interface Required { flagColor?: Actions["flagColor"]; alert?: boolean; moveFolder?: Actions["moveFolder"] }
export interface VariantData { instruction: string; help: string; inbox: Msg[]; keyed: string[]; required: Required }
export interface State { conditions: Condition[]; actions: Actions; saved: boolean }
export const initialState = (): State => ({
  conditions: [{ field: "from", op: "contains", value: "" }, { field: "subject", op: "contains", value: "" }],
  actions: { flag: false, flagColor: "red", alert: false, move: false, moveFolder: "lab", del: false },
  saved: false,
});
```

## Variant data (`variants.ts`)
Variant 0 — instruction „Nastavte pravidlo: e-maily z laboratoře s předmětem ‚KRITICKÁ HODNOTA‘ označit červeně a hned upozornit.“; `required: { flagColor: "red", alert: true }`; `keyed: ["m1", "m3"]`.
| id | from | subject | body (short) |
|---|---|---|---|
| m1 | laborator@fnbrno.cz | KRITICKÁ HODNOTA – draslík, pokoj 4 | Draslík 6,8 mmol/l. |
| m2 | laborator@fnbrno.cz | Výsledky – běžná kontrola | Výsledky v příloze. |
| m3 | laborator@fnbrno.cz | KRITICKÁ HODNOTA – troponin, pokoj 9 | Troponin zvýšen. |
| m4 | jidelna@fnbrno.cz | Jídelníček na příští týden | … |
| m5 | jana.svobodova@fnbrno.cz | Fwd: KRITICKÁ HODNOTA – jen pro info | Přeposílám pro info. |
| m6 | it@fnbrno.cz | Odstávka NIS v sobotu | … |

Variant 1 — instruction „Nastavte pravidlo: e-maily z transfuzní stanice s předmětem ‚URGENTNÍ‘ přesunout do složky Transfuze a hned upozornit.“; `required: { moveFolder: "transfuze", alert: true }`; `keyed: ["m1", "m3"]`.
| id | from | subject |
|---|---|---|
| m1 | transfuzni@fnbrno.cz | URGENTNÍ – krev pro pokoj 3 připravena |
| m2 | transfuzni@fnbrno.cz | Týdenní statistika |
| m3 | transfuzni@fnbrno.cz | URGENTNÍ – chybí podpis na žádance |
| m4 | jidelna@fnbrno.cz | URGENTNÍ: změna jídelníčku |
| m5 | it@fnbrno.cz | Aktualizace NIS |
| m6 | petr.maly@fnbrno.cz | Rozpis na víkend |

Variant 2 — instruction „Nastavte pravidlo: e-maily od podpory NIS s předmětem ‚ODSTÁVKA‘ označit oranžově a přesunout do složky NIS.“; `required: { flagColor: "orange", moveFolder: "nis" }`; `keyed: ["m1", "m3"]`.
| id | from | subject | body |
|---|---|---|---|
| m1 | nis-podpora@fnbrno.cz | ODSTÁVKA NIS – sobota 6:00–8:00 | … |
| m2 | nis-podpora@fnbrno.cz | Tip týdne: klávesové zkratky | … |
| m3 | nis-podpora@fnbrno.cz | ODSTÁVKA – laboratorní modul | … |
| m4 | zpravodaj@fnbrno.cz | Zpravodaj FN, prosinec | „…plánovaná odstávka NIS…“ |
| m5 | it@fnbrno.cz | Plánovaná ODSTÁVKA tiskáren | … |
| m6 | marie.dvorakova@fnbrno.cz | Oběd? | … |

`help` strings:
- v0: „Podmínka 1: Odesílatel obsahuje ‚laborator‘. Podmínka 2: Předmět obsahuje ‚KRITICKÁ HODNOTA‘. Pak zaškrtněte Označit barvou (červená) a Zobrazit upozornění. Náhled ukáže, které zprávy pravidlo zachytí.“
- v1: „Podmínka 1: Odesílatel obsahuje ‚transfuzni‘. Podmínka 2: Předmět obsahuje ‚URGENTNÍ‘. Pak zaškrtněte Přesunout do složky (Transfuze) a Zobrazit upozornění. Náhled ukáže, které zprávy pravidlo zachytí.“
- v2: „Podmínka 1: Odesílatel obsahuje ‚nis-podpora‘. Podmínka 2: Předmět obsahuje ‚ODSTÁVKA‘. Pak zaškrtněte Označit barvou (oranžová) a Přesunout do složky (NIS). Náhled ukáže, které zprávy pravidlo zachytí.“

Message bodies marked „…“ above are short neutral one-liners of your choice; they must **not** contain the subject keyword (except v2 m4, which must contain "odstávka").

## Matching (export from `score.ts`, used by the component's preview too)
```ts
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "").trim();
export function matches(c: Condition, m: Msg): boolean {
  const hay = norm(m[c.field]), needle = norm(c.value);
  if (c.op === "contains") return hay.includes(needle);
  if (c.op === "equals") return hay === needle;
  return !hay.includes(needle);
}
/** Conditions with an empty value are ignored. No active condition → matches nothing. All active conditions are ANDed. */
export function matchedIds(conds: Condition[], inbox: Msg[]): string[] {
  const active = conds.filter(c => norm(c.value) !== "");
  if (!active.length) return [];
  return inbox.filter(m => active.every(c => matches(c, m))).map(m => m.id);
}
```

## Component (`Component.tsx`)
1. Inbox: `<MailList messages={…} highlightIds={matchedIds(state.conditions, v.inbox)} />` (live preview).
2. Condition rows: `Select` field, `Select` op, `TextInput` value. `data-help-id` `"cond-0-value"`, `"cond-1-value"`. „+ podmínka“ appends `{ field: "body", op: "contains", value: "" }` (max 3); each extra row has a × remove button.
3. Actions: `Checkbox` + `Select` pairs; `data-help-id` `"act-flag"`, `"act-alert"`, `"act-move"`.
4. Preview line: „Pravidlo zachytí {n} z 6 zpráv“.
5. „Uložit pravidlo“ → `saved = true`, `SuccessFlash "Pravidlo uloženo"`, `complete()`.

## Help (when `helpActive`)
`<Highlight active label=…>` around: the value input of condition 1 („odesílatel“), condition 2 („předmět“), and each required action control („zaškrtnout“). Do not fill anything in.

## Scoring (`score.ts`)
```ts
function f1(m: string[], k: string[]) {
  if (!m.length) return 0;
  const tp = m.filter(x => k.includes(x)).length;
  if (!tp) return 0;
  const p = tp / m.length, r = tp / k.length;
  return (2 * p * r) / (p + r);
}
export function score(s: State, v: VariantData): TestReport {
  const m = matchedIds(s.conditions, v.inbox);
  const exact = m.length === v.keyed.length && m.every(x => v.keyed.includes(x));
  const conditionScore = exact ? 1 : 0.75 * f1(m, v.keyed);
  const req = v.required;
  const reqChecks: boolean[] = [];
  if (req.flagColor) reqChecks.push(s.actions.flag && s.actions.flagColor === req.flagColor);
  if (req.alert) reqChecks.push(s.actions.alert);
  if (req.moveFolder) reqChecks.push(s.actions.move && s.actions.moveFolder === req.moveFolder);
  let actionScore = reqChecks.filter(Boolean).length / reqChecks.length;
  const wrongMove = s.actions.move && s.actions.moveFolder !== req.moveFolder;   // includes "move" when not required
  if (wrongMove) actionScore -= 0.5;
  actionScore = Math.max(0, actionScore);
  return {
    score: 0.6 * conditionScore + 0.4 * actionScore,
    criticalError: s.actions.del,
    details: { conditions: s.conditions, actions: s.actions, matched: m, conditionScore, actionScore },
  };
}
```

## Unit tests (`score.test.ts`)
Variant 0:
| conditions | actions | expected |
|---|---|---|
| from contains "laborator" AND subject contains "kriticka hodnota" | red + alert | 1 |
| same, lowercase/no diacritics value | red + alert | 1 |
| subject contains "KRITICKÁ" only | red + alert | 0.6·0.75·0.8 + 0.4 = 0.76 |
| from contains "laborator" only | red + alert | 0.76 |
| subject only | red only | 0.36 + 0.2 = 0.56 |
| none | red + alert | 0.4 |
| exact | red + alert + move to Archiv | 0.6 + 0.4·0.5 = 0.8 |
| exact | red + alert + delete | critical |
Also `matchedIds` tests: empty values → `[]`; v2 rule "body contains odstavka" → includes m4.

## Definition (`definition.ts`)
```ts
export const definition: TestDefinition = {
  id: "A3-L3-mail-rule", area: 3, level: 3,
  competences: [{ id: "3.4", refs: ["CS3.4.17", "CS3.4.11", "LO3.4.34"] }, { id: "1.3" }],
  ksa: ["skill"], aiLabel: "implicit",
  title: "Build an e-mail rule to automate a routine",
  instruction: (v) => VARIANTS[v].instruction,
  help: (v) => VARIANTS[v].help,
  timeLimitMs: 30_000, passTimeMs: 25_000, completion: "auto", variantCount: 3, component: Component,
};
```

## Acceptance checklist
- [ ] Preview updates on every keystroke and highlights matched rows (✓ + bar, not colour-only).
- [ ] Matching ignores case and diacritics.
- [ ] Delete ticked → fail.
- [ ] Help highlights inputs/controls, fills nothing.

## One-try grading (2026-11-28)
Superseded parts: time limit, pass time, help and retry no longer exist (`docs/notes/2026-11-28-2124-honza-one-try-no-points.md`). Ticking an action the instruction did not ask for (flag, alert) is no longer solved.
