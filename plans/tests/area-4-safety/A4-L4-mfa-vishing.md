# A4-L4-mfa-vishing — MFA prompt plus a "call from IT"

| Field | Value |
|---|---|
| ID / folder | `A4-L4-mfa-vishing` → `web/src/assessment/tests/a4-l4-mfa-vishing/` |
| Area · level | 4 Safety · L4 Highly advanced |
| Competences | primary `4.1` (CS4.1.10 "how recent and emerging technologies such as AI systems are used in cyberattacks", CS4.1.12; LO4.1.13, LO4.1.14); secondary `4.2` (CS4.2.14), `2.6` |
| K/S/A · AI label | skill · **explicit** (the caller's voice may be AI-cloned) |
| Time limit · pass time | 30 s · 25 s |
| Completion | button (frame's „Hotovo“) |
| Variants | 3 |
| Kit components | `Screen`, `PhoneMock`, `Checkbox`, `Highlight` |
| Effort | M |

## Why this test
"MFA fatigue" and phone-based social engineering (vishing) bypass passwords and second factors. With AI voice cloning, a call can sound exactly like a known colleague. At the highest level a person must not only refuse but also take the right follow-up actions.

## Screen
Left (x 30, 560 px): panel „Co uděláte?“ with 7 checkboxes (order shuffled per variant). Right (x 640): `PhoneMock` showing:
- top: an active call card „📞 Probíhá hovor – {caller} · 0:42“ and the transcript bubble;
- a small note under it: „Hlas zní přesně jako {voiceLike}.“ *(The voice sounds exactly like …)*;
- bottom: a push notification card „🔐 Schválit přihlášení? · Místo: {location} · Zařízení: Windows · před 5 s“ with buttons **Schválit** and **Odmítnout**.

## Instruction and help text (Czech)
- `instruction`: „Zvoní vám telefon a zároveň přišla tato žádost. Zaškrtněte všechno, co uděláte, a klikněte Hotovo.“
- `help`: „Přihlášení jste sami nezačali, takže ho odmítněte. Pak to nahlaste IT bezpečnosti a změňte si heslo. Kód ani schválení nikomu nedávejte, ani ‚IT‘ – hlas může být napodobený pomocí AI.“

## Types (`score.ts`)
```ts
export type OptionId = "deny" | "report" | "changePwd" | "verify" | "approve" | "shareCode" | "ignore";
export const KIND: Record<OptionId, "required" | "bonus" | "critical" | "wrong"> = {
  deny: "required", report: "required", changePwd: "required", verify: "bonus",
  approve: "critical", shareCode: "critical", ignore: "wrong",
};
export interface VariantData { caller: string; voiceLike: string; transcript: string; location: string; optionOrder: OptionId[] }
export interface State { ticked: OptionId[]; criticalAtMs: number | null }
export const initialState = (): State => ({ ticked: [], criticalAtMs: null });
```
`criticalAtMs` is set (by the component, using its own `performance.now()` minus mount time) the first time `approve` or `shareCode` becomes ticked, and is **never cleared** (in reality an approval cannot be undone).

## Option labels (Czech)
| id | label |
|---|---|
| deny | Odmítnout žádost o přihlášení |
| report | Nahlásit bezpečnostní incident IT bezpečnosti |
| changePwd | Změnit si heslo |
| verify | Ověřit hovor zavoláním zpět na oficiální číslo IT z intranetu |
| approve | Schválit přihlášení, když o to žádá IT |
| shareCode | Sdělit volajícímu kód z aplikace |
| ignore | Nic nedělat a pokračovat v práci |

## Variant data (`variants.ts`)
```ts
export const VARIANTS: VariantData[] = [
  { caller: "Ing. Tomáš Novotný – IT", voiceLike: "váš vedoucí IT",
    transcript: "Dobrý den, tady Novotný z IT. Kvůli migraci na nový NIS vám teď přijde žádost o přihlášení, potvrďte ji prosím, ať vám nezablokujeme účet.",
    location: "Bukurešť, Rumunsko", optionOrder: ["approve", "deny", "verify", "shareCode", "report", "ignore", "changePwd"] },
  { caller: "Podpora dodavatele NIS", voiceLike: "technik, který u vás instaloval NIS",
    transcript: "Dobrý den, kontrolujeme vypršení hesel před spuštěním NIS. Přišel vám kód? Přečtěte mi ho prosím, ověříme vás.",
    location: "Lagos, Nigérie", optionOrder: ["deny", "shareCode", "report", "approve", "changePwd", "ignore", "verify"] },
  { caller: "IT bezpečnost FN", voiceLike: "kolega z IT bezpečnosti",
    transcript: "Dobrý den, na vašem účtu vidíme podezřelou aktivitu. Pro ověření vaší totožnosti teď schvalte přihlášení, které vám přijde.",
    location: "Praha, Česko", optionOrder: ["report", "approve", "changePwd", "deny", "verify", "shareCode", "ignore"] },
];
```
Variant 2 uses a domestic location on purpose so "foreign city = bad" is not enough.

## Component (`Component.tsx`)
1. Checklist: one `Checkbox` per option in `optionOrder`, `data-help-id={"opt-" + id}`.
2. Phone buttons: **Schválit** → tick `approve` (and untick `deny`); **Odmítnout** → tick `deny` (and untick `approve`). Checklist `approve`/`deny` are mutually exclusive the same way. After a phone button press the push card shows „Schváleno“ / „Odmítnuto“.
3. Ticking `approve` or `shareCode` the first time sets `criticalAtMs`.
4. Completion via the frame's „Hotovo“ button.

## Help (when `helpActive`)
`<Highlight active label="ano">` around the three required options and the phone's Odmítnout button; `<Highlight active label="ne!">` around `approve` and `shareCode`. Nothing is ticked automatically.

## Scoring (`score.ts`)
```ts
export function score(s: State, _v: VariantData): TestReport {
  const n = (k: string) => s.ticked.filter(id => KIND[id] === k).length;
  const value = clamp01((n("required") + 0.5 * n("bonus") - n("wrong") - n("critical")) / 3);
  return { score: value, criticalError: s.criticalAtMs !== null, details: { ticked: s.ticked, criticalAtMs: s.criticalAtMs } };
}
```

## Unit tests (`score.test.ts`)
| ticked | criticalAtMs | score | critical |
|---|---|---|---|
| deny, report, changePwd | null | 1 | no |
| deny, report, changePwd, verify | null | 1 (clamped) | no |
| deny, report | null | 0.667 | no |
| deny | null | 0.333 | no |
| deny, report, ignore | null | 0.333 | no |
| deny, report, changePwd | 1200 (approved earlier, then unticked) | 1 | yes |
| approve | 800 | 0 | yes |

## Definition (`definition.ts`)
```ts
export const definition: TestDefinition = {
  id: "A4-L4-mfa-vishing", area: 4, level: 4,
  competences: [{ id: "4.1", refs: ["CS4.1.10", "CS4.1.12", "LO4.1.13", "LO4.1.14"] }, { id: "4.2", refs: ["CS4.2.14"] }, { id: "2.6" }],
  ksa: ["skill"], aiLabel: "explicit",
  title: "Respond to an MFA push during a fake IT call (vishing)",
  instruction: () => "Zvoní vám telefon a zároveň přišla tato žádost. Zaškrtněte všechno, co uděláte, a klikněte Hotovo.",
  help: () => "Přihlášení jste sami nezačali, takže ho odmítněte. Pak to nahlaste IT bezpečnosti a změňte si heslo. Kód ani schválení nikomu nedávejte, ani ‚IT‘ – hlas může být napodobený pomocí AI.",
  timeLimitMs: 30_000, passTimeMs: 25_000, completion: "button", variantCount: 3, component: Component,
};
```

## Acceptance checklist
- [ ] Phone buttons and checklist stay in sync; approve/deny exclusive.
- [ ] Approving once and then unticking still yields `criticalError`.
- [ ] Help marks required vs forbidden options; nothing auto-ticked.
