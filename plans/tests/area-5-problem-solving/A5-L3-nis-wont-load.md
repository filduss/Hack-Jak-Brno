# A5-L3-nis-wont-load — Diagnose why the NIS won't load

| Field | Value |
|---|---|
| ID / folder | `A5-L3-nis-wont-load` → `web/src/assessment/tests/a5-l3-nis-wont-load/` |
| Area · level | 5 Problem solving · L3 Advanced |
| Competences | primary `5.1` (CS5.1.10 "use various solution-finding strategies to troubleshoot complex technical problems"; LO5.1.13) |
| K/S/A · AI label | skill · none |
| Time limit · pass time | 30 s · 25 s |
| Completion | auto (when the NIS loads, or when the helpdesk is called) |
| Variants | 3 (different root causes) |
| Kit components | `Screen` (clock, network, `helpTargets`), `BrowserWindow`, `ErrorPage`, `Toggle`, `Dialog`, `Highlight` |
| Effort | M–L |

## Why this test
Advanced users don't just restart and hope: they compare clues (does anything else work? does it work for colleagues? what exactly does the error say?) and find the cause. On go-live day these people take pressure off the helpdesk.

## Screen
`Screen` with taskbar (clock and network icon clickable). `BrowserWindow` with two tabs: „NIS“ (active, url `https://nis.fnbrno.cz`) and „Intranet“ (url `https://intranet.fnbrno.cz`), toolbar ⟳ reload and a „⋮“ menu with „Restartovat prohlížeč“ and „Vymazat mezipaměť“. Content = `ErrorPage` per variant. Bottom-right above the taskbar: a chat toast „💬 Marie: U mě NIS normálně jede.“ Top-right of the desktop: a small button „📞 Helpdesk (linka 4444)“.

Flyouts (small panels above the taskbar, closed by clicking elsewhere or Escape):
- **Network flyout** (click network icon): airplane-mode `Toggle`; list of Wi-Fi networks with status and a „Připojit“ button each.
- **Clock flyout** (click clock): current date/time and `Toggle` „Nastavit čas automaticky“.

## Instruction and help text (Czech)
- `instruction`: „NIS se vám nenačte. Zjistěte proč a opravte to.“
- `help`: per variant:
  - v0: „Podívejte se na datum vpravo dole – je špatně. Klikněte na hodiny a zapněte ‚Nastavit čas automaticky‘.“
  - v1: „Je zapnutý režim Letadlo. Klikněte na ikonu sítě vpravo dole a vypněte ho.“
  - v2: „Jste připojeni k síti pro hosty. Klikněte na ikonu sítě vpravo dole a připojte se k síti FN-ZAMESTNANCI.“

## Types (`score.ts`)
```ts
export type Cause = "clock" | "airplane" | "guestWifi";
export interface VariantData {
  cause: Cause;
  error: { icon: string; title: string; detail: string; code: string };
  intranetWorks: boolean;          // what the Intranet tab shows before the fix
  wrongClock: string;              // taskbar clock text before the fix
  help: string;
}
export interface Env { clockAuto: boolean; airplane: boolean; wifi: "FN-HOST" | "FN-ZAMESTNANCI" | "Kavarna-Free" | null }
export interface State {
  env: Env;
  actions: string[];                // ordered log: "reload", "restartBrowser", "clearCache", "openNetwork", "openClock", "intranetTab", "toggleAirplane", "connect:<ssid>", "toggleClockAuto", "helpdesk"
  cluesChecked: string[];           // distinct of: "network", "clock", "intranet"
  nisLoaded: boolean;
  helpdeskCalled: boolean;
}
export function initialEnv(v: VariantData): Env {
  return {
    clockAuto: v.cause !== "clock",
    airplane: v.cause === "airplane",
    wifi: v.cause === "airplane" ? null : v.cause === "guestWifi" ? "FN-HOST" : "FN-ZAMESTNANCI",
  };
}
export const initialState = (v: VariantData): State => ({ env: initialEnv(v), actions: [], cluesChecked: [], nisLoaded: false, helpdeskCalled: false });
/** The NIS works when the clock is right, airplane mode is off and we are on the staff network. */
export function isFixed(e: Env): boolean { return e.clockAuto && !e.airplane && e.wifi === "FN-ZAMESTNANCI"; }
```

## Variant data (`variants.ts`)
```ts
export const VARIANTS: VariantData[] = [
  { cause: "clock", wrongClock: "8:00  1. 1. 2020", intranetWorks: false,
    error: { icon: "🔒", title: "Vaše připojení není zabezpečené", detail: "Certifikát serveru ještě není platný nebo už vypršel. Datum v počítači možná není správné.", code: "NET::ERR_CERT_DATE_INVALID" },
    help: "Podívejte se na datum vpravo dole – je špatně. Klikněte na hodiny a zapněte ‚Nastavit čas automaticky‘." },
  { cause: "airplane", wrongClock: "10:42  27. 11. 2026", intranetWorks: false,
    error: { icon: "📡", title: "Nejste připojeni k internetu", detail: "Zkontrolujte síťové připojení.", code: "ERR_INTERNET_DISCONNECTED" },
    help: "Je zapnutý režim Letadlo. Klikněte na ikonu sítě vpravo dole a vypněte ho." },
  { cause: "guestWifi", wrongClock: "10:42  27. 11. 2026", intranetWorks: true,
    error: { icon: "⛔", title: "Stránka je dostupná jen ze sítě nemocnice", detail: "Připojte se k zaměstnanecké síti a zkuste to znovu.", code: "403 – mimo síť FN" },
    help: "Jste připojeni k síti pro hosty. Klikněte na ikonu sítě vpravo dole a připojte se k síti FN-ZAMESTNANCI." },
];
```
Correct clock after the fix: „10:42  27. 11. 2026“. Network icon: airplane → ✈ (`network="airplane"`), FN-HOST → `"guest"`, FN-ZAMESTNANCI → `"wifi"`, Kavarna-Free → `"guest"`.

## Component (`Component.tsx`)
1. `Screen clock={env.clockAuto ? "10:42  27. 11. 2026" : v.wrongClock} network={…} onClockClick={openClock} onNetworkClick={openNetwork} helpTargets={…}>`.
2. NIS tab content: if `nisLoaded` → a NIS login screen „Přihlášení do NIS“; else `ErrorPage` from `v.error`. Intranet tab: if `isFixed(env) || v.intranetWorks` → a simple intranet page; else the same kind of error (for clock: certificate error; for airplane: offline error). Switching to the Intranet tab logs `"intranetTab"` and adds clue `"intranet"`.
3. ⟳ reload: log `"reload"`; if `isFixed(env)` → `nisLoaded = true` → `complete()` after 600 ms; else the error page blinks once.
4. „⋮“ menu: „Restartovat prohlížeč“ → 1.5 s spinner overlay, log, same error; „Vymazat mezipaměť“ → toast „Mezipaměť vymazána“, log, same error.
5. Network flyout: open → log `"openNetwork"`, clue `"network"`. Airplane `Toggle` → `env.airplane`; when turned off, auto-connect to FN-ZAMESTNANCI after 500 ms („Připojeno“). Networks: FN-ZAMESTNANCI („zabezpečená, přihlášení účtem FN“), FN-HOST („pro návštěvy“), Kavarna-Free („otevřená“), each with „Připojit“ → `env.wifi = ssid`, log `"connect:<ssid>"`. Hidden (greyed) while airplane is on.
6. Clock flyout: open → log `"openClock"`, clue `"clock"`. `Toggle` „Nastavit čas automaticky“ → `env.clockAuto`.
7. After any env change: if `isFixed(env)` → auto-reload after 1 s (same as ⟳).
8. Helpdesk button → `Dialog` „Zavolat helpdesk?“ [Zavolat] [Zpět]; Zavolat → `helpdeskCalled = true`, log, toast „Hovor předán helpdesku“, `complete()`.

## Help (when `helpActive`)
Via `Screen.helpTargets`: v0 → `{ clock: "datum!" }`, v1 and v2 → `{ network: "síť" }`. When the matching flyout is open, also `<Highlight active>` around the control to use (clock-auto toggle / airplane toggle / FN-ZAMESTNANCI „Připojit“). Never change the setting automatically.

## Scoring (`score.ts`)
```ts
export function score(s: State, v: VariantData): TestReport {
  let value = 0;
  if (s.nisLoaded) value = 1;
  else if (s.helpdeskCalled) value = s.cluesChecked.length > 0 ? 0.6 : 0.4;
  return { score: value, details: { cause: v.cause, actions: s.actions, cluesChecked: s.cluesChecked, nisLoaded: s.nisLoaded, helpdeskCalled: s.helpdeskCalled } };
}
```
Useless actions (reload, restart, cache) don't reduce the score; they cost time (pass → ok) and appear in `actions`, which is great material for feedback („Prohlížeč jste restartovali 3×“).

## Unit tests (`score.test.ts`)
| state | expected |
|---|---|
| nisLoaded | 1 |
| helpdesk after opening the network flyout | 0.6 |
| helpdesk without any clue | 0.4 |
| nothing (time-out) | 0 |
Also `isFixed`: for each variant, `isFixed(initialEnv(v)) === false`; v0 with `clockAuto = true` → true; v1 with `airplane = false, wifi = "FN-ZAMESTNANCI"` → true; v2 with `wifi = "Kavarna-Free"` → false.

## Definition (`definition.ts`)
```ts
export const definition: TestDefinition = {
  id: "A5-L3-nis-wont-load", area: 5, level: 3,
  competences: [{ id: "5.1", refs: ["CS5.1.10", "LO5.1.13"] }],
  ksa: ["skill"], aiLabel: "none",
  title: "Diagnose why the NIS won't load",
  instruction: () => "NIS se vám nenačte. Zjistěte proč a opravte to.",
  help: (v) => VARIANTS[v].help,
  timeLimitMs: 30_000, passTimeMs: 25_000, completion: "auto", variantCount: 3, component: Component,
};
```

## Acceptance checklist
- [ ] Each variant's clues are visible without hovering (clock text, network icon, error text, colleague toast).
- [ ] Fixing the cause auto-reloads and shows the NIS login, then completes.
- [ ] Helpdesk path scores 0.6 / 0.4 depending on clues checked.
- [ ] Help highlights the clock or network icon, then the control in the flyout.

## One-try grading (2026-11-28)
Superseded parts: time limit, pass time, help and retry no longer exist (`docs/notes/2026-11-28-2124-honza-one-try-no-points.md`). Calling the helpdesk, joining FN-HOST or Kavarna-Free, turning airplane mode on and turning automatic time off are marked wrong buttons. Reload, restart browser, clear cache and opening panels stay neutral.
