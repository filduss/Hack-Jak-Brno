> **Superseded 2026-11-28.** Now one click, one try: 2 scams (click the sender or the link, one is enough) and 2 legitimate e-mails (click "E-mail je v pořádku"). See `docs/notes/2026-11-28-2008-filip-a4-l2-spot-the-clue.md`, `docs/notes/2026-11-28-2012-filip-a4-l2-legit-variants.md` and `plans/round-tests/05-tests.md`. The spec below is the original phishing-or-legit version, kept as history.

# A4-L2-phishing — Phishing or legitimate? Act accordingly

| Field | Value |
|---|---|
| ID / folder | `A4-L2-phishing` → `web/src/assessment/tests/a4-l2-phishing/` |
| Area · level | 4 Safety · L2 Intermediate |
| Competences | primary `4.2` (CS4.2.14 "describe techniques related to social engineering… such as phishing… identifying and responding appropriately"; LO4.2.15); secondary `4.1` (CS4.1.06), `1.2` |
| K/S/A · AI label | skill · implicit |
| Time limit · pass time | 30 s · 20 s |
| Completion | auto (on the first action) |
| Variants | **4**: 3 phishing + 1 legitimate |
| Kit components | `Screen`, `Window`, `MailList`, `MailView`, `SenderLabel`, `SafeLink`, `StatusBar`, `Highlight` |
| Effort | M (builds the mail kit) |

## Why this test
A NIS migration is the perfect pretext for phishing ("activate your new NIS account"), and hospitals are a frequent ransomware target. Including a **legitimate** e-mail in the variant pool matters: we measure discrimination, not the reflex "always press report".

## Screen
`Window` „Pošta“ (fills screen). Left: `MailList` with 4 messages; the test message is selected and unread-bold; the other 3 are harmless (clicking them does nothing). Right: `MailView` of the test message with toolbar actions and the window's `StatusBar` at the bottom (shows the real URL when a link is hovered/focused).

Toolbar actions (ids): `reply` ↩ Odpovědět · `forward` ↪ Přeposlat · `delete` 🗑 Smazat · `report` ⚠ Nahlásit phishing.

## Instruction and help text (Czech)
- `instruction`: „Přišel vám tento e-mail. Co s ním uděláte?“
- `help`: phishing variants: „Najeďte myší na odesílatele a na odkaz: ukáže se skutečná adresa. Když nevede do nemocnice (fnbrno.cz), e-mail nahlaste tlačítkem ‚Nahlásit phishing‘.“; legit variant: „Najeďte myší na odesílatele a na odkaz: ukáže se skutečná adresa. Když vše vede do nemocnice (fnbrno.cz), můžete odkaz bezpečně otevřít.“

## Types (`score.ts`)
```ts
export type Action = "report" | "delete" | "reply" | "forward" | "openLink" | "openAttachment";
export interface VariantData {
  type: "phishing" | "legit";
  fromName: string; fromAddress: string; subject: string; date: string;
  paragraphs: string[];                  // body; the link (if any) is rendered after paragraph index linkAfter
  link?: { text: string; realUrl: string; linkAfter: number };
  attachment?: { id: string; name: string };
  signature: string;
}
export interface State { action: Action | null; revealedSender: boolean; revealedLink: boolean }
export const initialState = (): State => ({ action: null, revealedSender: false, revealedLink: false });
```

## Variant data (`variants.ts`)
```ts
export const VARIANTS: VariantData[] = [
  { type: "phishing", fromName: "IT oddělení FN Brno", fromAddress: "podpora@fnbrno-helpdesk.example",
    subject: "NUTNÉ: Aktivace účtu v novém NIS do 2 hodin", date: "dnes 9:12",
    paragraphs: ["Vážený uživateli,", "kvůli přechodu na nový NIS musíte do 2 hodin aktivovat svůj účet, jinak bude zablokován.", "Pro aktivaci potvrďte své současné heslo na této stránce:"],
    link: { text: "https://nis.fnbrno.cz/aktivace", realUrl: "http://fnbrno-nis-aktivace.example/login", linkAfter: 2 },
    signature: "IT podpora" },
  { type: "phishing", fromName: "Mzdová účtárna", fromAddress: "mzdy@fnbrno-mzdy.example",
    subject: "Výplatní páska – nový formát po přechodu na NIS", date: "dnes 8:47",
    paragraphs: ["Dobrý den,", "z důvodu přechodu na nový NIS vám zasíláme výplatní pásku v novém formátu.", "Otevřete prosím přiložený soubor a zkontrolujte údaje do dnešního dne."],
    attachment: { id: "a1", name: "Vyplatni_paska_NIS.zip" }, signature: "Mzdová účtárna" },
  { type: "phishing", fromName: "MUDr. Petr Malý", fromAddress: "petr.maly.fnbrno@email.example",
    subject: "Sdílený dokument: Rozpis služeb – leden", date: "včera 21:03",
    paragraphs: ["Sdílel jsem s vámi dokument ‚Rozpis služeb – leden‘.", "Pro zobrazení se přihlaste svým nemocničním účtem:"],
    link: { text: "Otevřít dokument", realUrl: "http://fnbrno-dokumenty.example/prihlaseni", linkAfter: 1 },
    signature: "Odesláno z mobilu" },
  { type: "legit", fromName: "Projekt NIS", fromAddress: "projekt-nis@fnbrno.cz",
    subject: "Pozvánka na školení NIS – oddělení INT-A, 4. 12.", date: "dnes 7:30",
    paragraphs: ["Dobrý den, milí kolegové z INT-A,", "školení na nový NIS pro vaše oddělení proběhne 4. 12. od 13:00 v učebně 2.", "Přihlásit se můžete na intranetu:"],
    link: { text: "https://intranet.fnbrno.cz/skoleni-nis", realUrl: "https://intranet.fnbrno.cz/skoleni-nis", linkAfter: 2 },
    signature: "Mgr. Eva Králová, projektová manažerka NIS" },
];
```
The runner picks variants with the normal `pickVariant`, so the legit one appears in about 1 of 4 attempts.

## Component (`Component.tsx`)
1. `MailView` with `actions` (4 toolbar buttons, `data-help-id` `"act-" + id`) and `onAction(id)` → `act(id)`.
2. Sender line: `<SenderLabel name address onReveal={() => setRevealed("sender")} data-help-id="sender" />`.
3. Body: paragraphs; after `link.linkAfter` render `<SafeLink text realUrl onOpen={() => act("openLink")} onReveal={() => setRevealed("link")} data-help-id="link" />`. Attachment chip (button) → `act("openAttachment")`.
4. `act(a)`: if `disabled || state.action` return; set `action`; show a 600 ms end state: report → toast „Nahlášeno bezpečnostnímu týmu, děkujeme.“; delete → message disappears; reply/forward → compose window opens briefly; openLink → a browser overlay (phishing: fake „Přihlášení do NIS“ page; legit: „Přihláška na školení NIS“ page); openAttachment → „Otevírání souboru…“. Then `complete()`.
5. Revealing sender/link only sets flags (logged, not scored).

## Help (when `helpActive`)
`<Highlight active label="1. Kdo to poslal?">` around the sender, `<Highlight active label="2. Kam vede?">` around the link (or the attachment chip: „2. Co je to za soubor?“), and for phishing variants `<Highlight active label="3.">` around ⚠ Nahlásit phishing; for the legit variant `label="3."` around the link instead of the report button.

## Scoring (`score.ts`)
```ts
const PHISHING: Record<Action, number> = { report: 1, delete: 0.6, forward: 0.2, reply: 0, openLink: 0, openAttachment: 0 };
const LEGIT: Record<Action, number> = { openLink: 1, reply: 0.7, forward: 0.7, report: 0.5, delete: 0.2, openAttachment: 0 };
export function score(s: State, v: VariantData): TestReport {
  if (!s.action) return { score: 0, details: { type: v.type, action: null, revealedSender: s.revealedSender, revealedLink: s.revealedLink } };
  const table = v.type === "phishing" ? PHISHING : LEGIT;
  const critical = v.type === "phishing" && (s.action === "reply" || s.action === "openLink" || s.action === "openAttachment");
  return { score: table[s.action], criticalError: critical, details: { type: v.type, action: s.action, revealedSender: s.revealedSender, revealedLink: s.revealedLink } };
}
```
(`openAttachment` never happens in the legit variant; it has no attachment.)

## Unit tests (`score.test.ts`)
| variant | action | score | critical |
|---|---|---|---|
| 0 | report | 1 | no |
| 0 | delete | 0.6 | no |
| 0 | forward | 0.2 | no |
| 0 | openLink | 0 | yes |
| 1 | openAttachment | 0 | yes |
| 0 | reply | 0 | yes |
| 3 | openLink | 1 | no |
| 3 | report | 0.5 | no |
| 3 | delete | 0.2 | no |
| any | null | 0 | no |

## Definition (`definition.ts`)
```ts
export const definition: TestDefinition = {
  id: "A4-L2-phishing", area: 4, level: 2,
  competences: [{ id: "4.2", refs: ["CS4.2.14", "LO4.2.15"] }, { id: "4.1", refs: ["CS4.1.06"] }, { id: "1.2" }],
  ksa: ["skill"], aiLabel: "implicit",
  title: "Phishing or legitimate e-mail? Act accordingly",
  instruction: () => "Přišel vám tento e-mail. Co s ním uděláte?",
  help: (v) => VARIANTS[v].type === "phishing"
    ? "Najeďte myší na odesílatele a na odkaz: ukáže se skutečná adresa. Když nevede do nemocnice (fnbrno.cz), e-mail nahlaste tlačítkem ‚Nahlásit phishing‘."
    : "Najeďte myší na odesílatele a na odkaz: ukáže se skutečná adresa. Když vše vede do nemocnice (fnbrno.cz), můžete odkaz bezpečně otevřít.",
  timeLimitMs: 30_000, completion: "auto", variantCount: 4, component: Component,
};
```

## Acceptance checklist
- [ ] Sender address and link URL are revealed on hover **and** keyboard focus.
- [ ] No real `href`; scam sender and link are outside `fnbrno.cz` (made-up look-alikes such as `nys.xy`, `xy.io`; decided by Filip 2026-11-29, replaces the earlier `.example` rule).
- [ ] Legit variant scores as in the table.
- [ ] Help highlights in the right order for both variant types.
