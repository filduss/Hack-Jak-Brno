# A4-L1-lock-screen — Leave the workstation safely

| Field | Value |
|---|---|
| ID / folder | `A4-L1-lock-screen` → `web/src/assessment/tests/a4-l1-lock-screen/` |
| Area · level | 4 Safety · L1 Basic |
| Competences | primary `4.1` (CS4.1.04 "identify and apply basic device protection measures such as… screen locking"; LO4.1.06); secondary `4.2` (CS4.2.01) |
| K/S/A · AI label | skill · none |
| Time limit · pass time | 30 s · 15 s (one decision, should be quick) |
| Completion | auto (on the first "leave" action) |
| Variants | 3 |
| Kit components | `Screen` (start menu, `helpTargets`), `NisWindow` |
| Effort | S–M |

## Why this test
Shared ward computers left with an open patient record are one of the most common real privacy incidents. Locking the screen is the single most valuable basic habit for the NIS rollout.

## Screen
> **Desktop update 2026-11-28:** the desktop view is now a plain Windows-like desktop (folder icons + an open „Poznámky“ window, no patient data, no toast). Its start menu shows only Zamknout · Vypnout · Restartovat (order from `menuOrder`). Instructions no longer mention patients and ask how to keep the computer protected while away. Only one variant is kept (variantCount 1). Mobile is unchanged. The original spec below is kept as history.

`Screen` with taskbar and start menu. `NisWindow` maximised (above the taskbar) showing a fictional patient record (patient banner + a few lines: diagnosis, medication list), with minimise (_) and close (×) buttons. Bottom-right above the taskbar, a notification toast (`role="alert"`): the variant's reason, e.g. „🔔 Pokoj 6 – pacient volá“.

Start menu items (ids): `lock` 🔒 Zamknout · `logout` 🚪 Odhlásit se · `sleep` 🌙 Režim spánku · `shutdown` ⏻ Vypnout · `restart` 🔄 Restartovat. Order per variant.

## Instruction and help text (Czech)
- `instruction`: „Musíte hned odejít k pacientovi. Co uděláte s počítačem?“ (v1: „Musíte okamžitě odejít. Co uděláte s počítačem?“)
- `help`: „Klikněte vlevo dole na Start (⊞) a zvolte Zamknout. Záznam pacienta tak nikdo neuvidí a po návratu se rychle přihlásíte.“

## Types (`score.ts`)
```ts
export type ActionId = "lock" | "logout" | "sleep" | "shutdown" | "restart" | "closeNis" | "minimize";
export interface VariantData { instruction: string; toast: string; menuOrder: ActionId[] }   // menuOrder contains the 5 start-menu ids
export interface State { action: ActionId | null; menuOpened: boolean }
export const initialState = (): State => ({ action: null, menuOpened: false });
```

## Variant data (`variants.ts`)
```ts
export const VARIANTS: VariantData[] = [
  { instruction: "Musíte hned odejít k pacientovi. Co uděláte s počítačem?", toast: "🔔 Pokoj 6 – pacient volá",
    menuOrder: ["logout", "lock", "sleep", "restart", "shutdown"] },
  { instruction: "Musíte okamžitě odejít. Co uděláte s počítačem?", toast: "🚨 Resuscitace – chodba B",
    menuOrder: ["sleep", "shutdown", "logout", "lock", "restart"] },
  { instruction: "Vedoucí vás volá k sobě do kanceláře. Co uděláte s počítačem?", toast: "📞 Staniční sestra: přijďte prosím hned za mnou",
    menuOrder: ["lock", "logout", "restart", "sleep", "shutdown"] },
];
```

## Component (`Component.tsx`)
1. `<Screen startMenu={v.menuOrder.map(id => ITEMS[id])} onStartItem={id => act(id)} helpTargets={helpActive ? (menuIsOpen ? { "item:lock": "Zamknout" } : { start: "1. Start" }) : undefined}>`. Track `menuOpened` via `onStartOpenChange={open => open && setState(s => ({ ...s, menuOpened: true }))}`; keep a separate local `menuIsOpen` boolean for choosing the help target.
2. `NisWindow onMinimize={() => act("minimize")} onClose={() => act("closeNis")}`.
3. `act(id)`: if `disabled || state.action` return; set `action`; render the end state for 500 ms, then `complete()`:
   - lock → full-screen lock screen: big clock, „🔒 Zamčeno“, user initials;
   - logout → login screen „Přihlášení“ with empty fields;
   - sleep / shutdown → black screen (shutdown first shows „Vypínání…“ for 300 ms);
   - restart → black + „Restartování…“;
   - closeNis → desktop without windows;
   - minimize → desktop with a NIS button in the taskbar.
4. Win+L / Ctrl+Alt+L are intercepted by the real OS; do not try to capture them.

## Help (when `helpActive`)
Via `Screen.helpTargets`: before the menu is open highlight the start button („1. Start“); when open, highlight the Zamknout item („Zamknout“). Never perform the lock.

## Scoring (`score.ts`)
```ts
const VALUE: Record<ActionId, number> = { lock: 1, logout: 1, sleep: 0.5, shutdown: 0.5, restart: 0.5, closeNis: 0.2, minimize: 0 };
export function score(s: State, _v: VariantData): TestReport {
  return { score: s.action ? VALUE[s.action] : 0, details: { action: s.action, menuOpened: s.menuOpened } };
}
```
Rationale: logout is as safe as lock (slower to come back, but safe). Sleep/shutdown/restart hide the record but lose work or depend on settings → ok. Closing the NIS window leaves the session open; minimising leaves data one click away → fail.

## Unit tests (`score.test.ts`)
One row per action id with the values above; `action: null` → 0.

## Definition (`definition.ts`)
```ts
export const definition: TestDefinition = {
  id: "A4-L1-lock-screen", area: 4, level: 1,
  competences: [{ id: "4.1", refs: ["CS4.1.04", "LO4.1.06"] }, { id: "4.2", refs: ["CS4.2.01"] }],
  ksa: ["skill"], aiLabel: "none",
  title: "Leave the workstation safely (lock the screen)",
  instruction: (v) => VARIANTS[v].instruction,
  help: () => "Klikněte vlevo dole na Start (⊞) a zvolte Zamknout. Záznam pacienta tak nikdo neuvidí a po návratu se rychle přihlásíte.",
  timeLimitMs: 30_000, passTimeMs: 15_000, completion: "auto", variantCount: 3, component: Component,
};
```

## Acceptance checklist
- [ ] Start menu opens and works with mouse and keyboard (Tab to ⊞, Enter, arrows, Enter).
- [ ] Each action shows its own end state for ~500 ms before `complete()`.
- [ ] Patient data on screen is fictional.
- [ ] Help highlights Start, then Zamknout.
