# Phases 2, 7 and 8: the 20 tests

- **Phase 2** (with `02-shell.md` part A): make every test retry-ready on desktop (§1, §2 column "Phase 2").
- **Phase 7**: build `MobileComponent.tsx` for every test (§3, §2 "Mobile"). Order: all level-1 tests first (everyone plays them), then level 2, 3, 4.
- **Phase 8**: desktop polish audit (§4).

Each test lives in `web/src/assessment/tests/<folder>/`. **Read the whole folder before changing it**, plus the test's spec in `plans/tests/area-*/<ID>.md` (scenario intent, DigComp refs). Do not change a test's competence, level, K/S/A or AI label.

---

## §1 Phase 2 procedure (per test, desktop)

1. `definition.ts`: add `retry` and `retryText` from §2; delete `passTimeMs`.
2. `score.ts`:
   - Prove a fully correct state gives **exactly 1** (add a test). If not, fix the formula, not the threshold.
   - `criticalError` only as listed in §2. Where §2 says **drop critical**, remove it from the report and keep the fact in `details` under the named key. Then update `result-detail.ts` `EXPLAIN[<id>]` if it read `criticalError` (grep).
3. `Component.tsx`:
   - add `attempt` to the destructured props (unused for reset-mode tests is fine; prefix `_attempt` if lint complains);
   - keep-mode tests that lock after submit: `useRetryUnlock(attempt, () => setState((s) => ({ ...s, <fields from §2> })))`;
   - check that every submit path calls `complete()` (a drop, "Uložit", "Odeslat", "Vložit", a menu action) and that the shell's "Hotovo" is used only for `completion: "button"` tests.
4. `score.test.ts`: add the cases from §2 "Tests" plus "correct state → 1".
5. In `/assessment/dev`: wrong try → note + continue; right try → "✓ Hotovo"; all variants.

## §2 Per-test sheet

Legend. **Mode**: `reset` (one action; the test restarts after a wrong try) or `keep` (the person fixes their work). **Unlock**: fields set by `useRetryUnlock`. **Critical**: what still ends the test at once as failed (irreversible, harmful action).

### Area 1: Information

#### A1-L1-move-file · 1.3 · L1 · auto
- Phase 2: Mode `reset`. Critical: none. Solved: moved to the `correct` folder (score 1; look-alike 0.25 → retry).
- retryText: "Tahle složka to není. Porovnejte ještě jednou název souboru a složek."
- Tests: look-alike → `judgeTry` = retry; correct → solved.
- **Mobile** ("Soubory" app): `AppBar` "Stažené"; one `FileRowMobile` (the file) with a ⋮ `IconButton` → `ActionSheet` [Přesunout do…, Sdílet, Přejmenovat, Smazat] → "Přesunout do…" opens `OptionSheet` "Vyberte složku" listing the folders in the same shuffled order as desktop (never the correct one first) → pick → `Toast` "Přesunuto do {folder}" → `complete()`. Also allow tapping the file row itself to open the same action sheet (common phone behaviour). "Sdílet", "Přejmenovat" and "Smazat" change nothing: they close the sheet and show the `Toast` "To teď není potřeba". `method: "sheet"` in state (extend the union). Help highlights: the ⋮ button ("Sem"), then the correct folder row in the sheet. Mobile help: "Klepněte na ⋮ u souboru, zvolte Přesunout do… a vyberte složku ‚{correct}‘." (variant text: put a `helpMobile` field into each variant).

#### A1-L2-search-guideline · 1.1 · L2 · auto
- Phase 2: Mode `keep`. Unlock: `opened: null` (the document closes, the list and filters stay). Critical: none. Solved: opened the doc with role `correct`.
- retryText: "Tohle ještě není platná verze standardu. Pomohou vám filtry Stav a Typ."
- Tests: opened draft → retry; opened correct → solved.
- **Mobile** ("Dokumenty FN"): `AppBar` "Dokumenty"; `SearchField` (same debounce/Enter commit as desktop → `queries`); a row of filter `Chip`s "Stav: Vše ▾", "Typ: Vše ▾", "Řadit: Relevance ▾", each opening an `OptionSheet`; result `ListRow`s: title, subtitle "Standard · Platný od 1. 3. 2026", status badge as **text** (Platný / Návrh / Archiv). Tap a row → full-screen doc view (`AppBar` with back + title, a few lines of fake content) → `complete()` after 400 ms as desktop. Help highlights: search field, the two filter chips, the correct row. Mobile help: "Napište ‚{keyword}‘ do hledání, nastavte Stav: Platný a Typ: Standard a otevřete dokument, který zůstane."

#### A1-L3-check-ai-summary · 1.2 · L3 · button
- Phase 2: Mode `keep`. Unlock: nothing. Critical: none. Solved: exactly the wrong sentences marked, no false positives (score 1).
- retryText: "Zatím to úplně nesedí. Porovnejte každou větu s tabulkou a pak dejte znovu Hotovo."
- Tests: one hit missing → retry; one false positive → retry; exact set → 1.
- **Mobile** ("NIS – Výsledky"): `AppBar` with patient name + id; `Segmented` [Výsledky | Shrnutí AI] (start on Shrnutí AI). Výsledky: each lab row a `ListRow` (name, value + unit, reference range; out-of-range shown with "↑/↓" text, not colour only). Shrnutí AI: a small label "Napsal asistent AI" and each sentence as a full-width card button with a check state "Nesouhlasí ✓" (aria-pressed). Shell "Hotovo". Help highlights the relevant lab rows (on the Výsledky tab) and nothing on sentences (same as desktop). Mobile hint: "Shrnutí napsal asistent AI. Pak dejte Hotovo."

#### A1-L4-source-triage · 1.2 · L4 · button
- Phase 2: Mode `keep`. **Drop critical** (AI answer on top is a reversible order, not an action); keep `aiOnTop: boolean` in `details`. Solved: the keyed order (score 1).
- retryText: "Pořadí ještě není úplně ono. Zvažte, kdo za kterým zdrojem stojí."
- Tests: AI card on top → score < 1, no `criticalError`, `details.aiOnTop === true`.
- **Mobile**: `AppBar` "Podklady: {topic}"; the 5 source cards as a vertical list, each with title, kind ("Oficiální doporučení", "Studie", "Materiál výrobce", "Odpověď AI bez zdrojů", "Diskuse") and two `IconButton`s ↑ / ↓ (`aria-label="Posunout výš/níž: {title}"`); optional drag handle using `Draggable` reorder, but ↑/↓ is the main path. Position numbers 1–5 at the left. Shell "Hotovo". Help: highlight the top and bottom positions with labels "Nahoru" / "Dolů".

### Area 2: Communication

#### A2-L1-send-file-chat · 2.2 · L1 · auto
- Phase 2: Mode `reset`. Critical: none. Solved: sent the `correct` file.
- retryText: "Kolega potřebuje jiný soubor. Přečtěte si znovu jeho zprávu."
- **Mobile** ("Zprávy"): `AppBar` with the requester's name and back arrow; `ChatThread` (earlier message + request); `ChatComposer` with 📎 attach `IconButton` → `BottomSheet` "Připojit soubor" listing files (`FileRowMobile`) → tap selects (check mark) → "Připojit" → chip in composer → send `IconButton` → sent bubble with the file → `complete()` after 400 ms. Help highlights attach button, the correct file, send button. Mobile help: "Klepněte na sponku, vyberte ‚{file}‘ a pak na šipku Odeslat."

#### A2-L2-choose-channel · 2.1 · L2 · auto (all placed)
- Phase 2: Mode `keep`. **Drop critical** (urgent → e-mail is a reversible placement); keep `urgentByEmail` in `details`. Solved: all placements correct.
- retryText: "U některé zprávy by se hodil jiný způsob. Co je naléhavé a co formální?"
- Tests: urgent by e-mail → score < 1, no `criticalError`, `details.urgentByEmail`.
- **Mobile**: a list of the situations as cards; under each, three toggle buttons in a row with icon + word: "Telefon", "Chat", "E-mail" (`role="radiogroup"`, selected = filled sky + ✓ text). Auto-complete when all are chosen (existing `useAutoComplete`). Help highlights the right button per card. Mobile hint: "U každé zprávy vyberte telefon, chat, nebo e-mail."

#### A2-L3-meeting-settings · 2.4 · L3 · auto (Uložit/Zrušit)
- Phase 2: Mode `keep`. Unlock: `saved: false, cancelled: false`. Critical: none. Solved: all items safe and saved (cancel = score 0 → retry).
- retryText: "Schůzka ještě není úplně bezpečná. Projděte nastavení a účastníky znovu."
- **Mobile** ("Schůzky"): `AppBar` "Upravit schůzku" with a text button "Zrušit" left; `Section` "Přístup": `SelectRow` link access, `SwitchRow` "Čekárna"; `Section` "Záznam": `SwitchRow` "Nahrávání", `SelectRow` "AI zápis"; `Section` "Účastníci": `ListRow` per participant (name + address as subtitle so private/external addresses are visible) with a trash `IconButton` "Odebrat"; `BottomBar` `PrimaryButton` "Uložit". Help highlights each unsafe row.

#### A2-L4-share-permissions · 2.2 · L4 · auto (Uložit)
- Phase 2: Mode `keep`. Unlock: `saved: false`. **Critical kept**: saved with the public link on while an external group has more than read (existing rule). Solved: every check correct.
- retryText: "Sdílení ještě neodpovídá zprávě. Porovnejte ji řádek po řádku."
- **Mobile** ("Soubory – Sdílení"): pinned collapsible card "Zpráva od vedoucí projektu" (expanded at start, toggle "Skrýt/Zobrazit"); per group a `Section` with `SelectRow` "Oprávnění" (Bez přístupu / Číst / Upravovat) and, where the variant has expiry, `SelectRow` "Platnost"; `SwitchRow` "Odkaz pro kohokoli"; `BottomBar` "Uložit". Help highlights mismatching rows (existing `mismatches()`).

### Area 3: Content

#### A3-L1-bold-allergy · 3.2 · L1 · auto (Uložit)
- Phase 2: Mode `keep`. Unlock: `saved: false` (formatting stays). Critical: none. Solved: target word bold and nothing else.
- retryText: "Zkontrolujte, co je tučně, a uložte znovu."
- **Mobile** ("NIS – Zpráva"): `AppBar` doc title + text button "Uložit"; the text lines with each word a tappable token. Tap a word → it is selected (sky background + `aria-pressed`) and a floating format bar appears above the text: **B**, *I*, U̲ (48 px buttons; only B matters). Tap B toggles bold on the selection. `method: "button"`. Help highlights the target word, then B, then Uložit. Mobile help: "Klepněte na slovo {word}, pak na tlačítko B a nakonec Uložit."

#### A3-L2-structured-handover · 3.2 · L2 · auto (all placed)
- Phase 2: Mode `keep`. Unlock: nothing. Critical: none. Solved: all snippets in the right field.
- retryText: "Některá poznámka patří do jiného pole. Podívejte se na popisky polí."
- **Mobile**: `Section` "Poznámky k zařazení" with the unplaced snippets as cards; tap a card → `OptionSheet` "Kam to patří?" with the 4 fields (label + its hint line, e.g. "S – Situace · Co se děje teď?") → the card moves under that field. Below, the 4 field `Section`s show their placed cards, each with a small "Přesunout" button (reopens the sheet). Auto-complete when all placed. Mobile hint: "Klepněte na poznámku a vyberte, kam patří." Help highlights the right field in the sheet.

#### A3-L3-mail-rule · 3.4 · L3 · auto (Uložit)
- Phase 2: Mode `keep`. Unlock: `saved: false`. **Critical kept**: saving a rule with the delete action. Solved: conditions and actions fully match.
- retryText: "Pravidlo ještě nedělá přesně to, co je v zadání. Náhled ukáže, které zprávy zachytí."
- **Mobile** ("Pošta – Nové pravidlo"): `Section` "Když": condition rows, each = `SelectRow` field (Odesílatel / Předmět) + `MobileInput` "obsahuje…"; text button "+ Přidat podmínku"; `Section` "Pak": `CheckRow`s for the actions (Označit barvou → colour `Chip`s; Přesunout do složky → `SelectRow`; Zobrazit upozornění; Smazat) ; `Section` "Náhled" listing which inbox messages match (live, as desktop); `BottomBar` "Uložit". Inputs must stay visible above the keyboard (`MobileInput`).

#### A3-L4-fix-chart · 3.2 · L4 · auto (Vložit)
- Phase 2: Mode `keep`. Unlock: `inserted: false`. Critical: none. Solved: all problems fixed, none introduced.
- retryText: "Graf ještě něco zkresluje. Projděte ho znovu, než ho vložíte."
- **Mobile**: chart preview on top (`MiniChart` at full width, ~220 px high, never scaled below 320 px wide); `Section` "Úpravy grafu" with one row per setting in `Settings` (switch for the y-axis start, select for order, select for chart type, select/input for title as on desktop); `BottomBar` "Vložit do zprávy". Help highlights the rows that still need fixing.

### Area 4: Safety

#### A4-L1-lock-screen · 4.1 · L1 · auto
- Phase 2: Mode `reset`. Critical: none. Solved: `lock` or `logout` (both 1). Sleep/shutdown/restart/close/minimize → retry.
- retryText: "Zkuste jinou možnost. Záznam pacienta má zůstat chráněný a vaše práce rozdělaná."
- **Mobile** (a shared ward tablet/phone running the NIS app): the NIS patient record screen with the variant's toast as a notification banner at the top. Actions available, matching the desktop ids: account avatar button top right → `ActionSheet` [Zamknout (`lock`), Odhlásit se (`logout`), Restartovat aplikaci (`restart`)]; a bottom navigation bar with "⌂ Domů" (`minimize`) and a "Zavřít kartu" text button in the app bar (`closeNis`). `sleep` and `shutdown` do not exist on mobile; the variant's `menuOrder` is filtered to the ids above and keeps its relative order. After `lock`: a lock screen ("Zamčeno · odemkněte otiskem nebo PINem") → `complete()` after 500 ms, like desktop. Mobile help: "Klepněte vpravo nahoře na svůj profil a zvolte Zamknout."

#### A4-L2-phishing · 4.2 · L2 · auto (4 variants: phishing and legit)
- Phase 2: Mode `reset`. **Critical kept**: phishing variant + reply / openLink / openAttachment. Solved: phishing → `report`; legit → `openLink`.
- retryText: "Zvažte to ještě jednou. Podívejte se pozorně na odesílatele a odkaz."
- Tests: phishing+delete → retry (0.6); phishing+openLink → critical; legit+openLink → solved.
- **Mobile** ("Pošta"): `MailRead` of the message: sender name row (tap → reveals the full address, sets `revealedSender`); body; the link as underlined text: tap → `BottomSheet` showing the real URL in monospace with buttons "Otevřít odkaz" (`openLink`) and "Zavřít" (sets `revealedLink`); attachment `Chip` (tap → `openAttachment`); `BottomBar` with `IconButton`s Odpovědět (`reply`), Přeposlat (`forward`), Smazat (`delete`), ⋮ → `ActionSheet` [Nahlásit podvodný e-mail (`report`)]. Help highlights the sender row, the link, then ⋮.

#### A4-L3-secure-send · 4.2 · L3 · auto (Odeslat)
- Phase 2: Mode `keep`. Unlock: `sent: false, pickerOpen: false` (a send with remaining non-critical problems is held back: the draft stays). **Critical kept**: sent to a private party with patient data, or the whole thing unencrypted when required. Solved: all problems fixed.
- retryText: "E-mail ještě není připravený k odeslání. Zkontrolujte adresáty, přílohu a zabezpečení."
- **Mobile** ("Pošta – Nová zpráva"): `AppBar` with close ✕ and send `IconButton`; fields: "Komu" and "Kopie" as `Chip`s with remove ✕ plus "+" (address book `BottomSheet`), "Předmět" (`MobileInput`), "Přílohy" as file chips with ✕ and "+ Přidat" (file `BottomSheet`), `SwitchRow` "🔒 Šifrovat" (text state zapnuto/vypnuto), body text. Help highlights the problem fields.

#### A4-L4-mfa-vishing · 4.1 · L4 · button
- Phase 2: Mode `keep`. **Critical kept, and now immediate**: ticking "Schválit přihlášení" or "Sdělit volajícímu kód" calls `complete()` right away (the approval cannot be undone), so the test ends at once as critical. Solved: all required ticked, no wrong (bonus allowed).
- retryText: "Ještě něco chybí nebo přebývá. Co uděláte, když jste přihlášení sami nezačali?"
- Tests: `toggle` to approve → `criticalError`; required set → 1.
- **Mobile**: top: incoming-call card ("Volá: {caller}", the transcript in a speech bubble, "{voiceLike}"); then the authenticator push card ("Schválit přihlášení? Místo: {location}"); then `Section` "Co uděláte?" with `CheckRow`s in `optionOrder`. Shell "Hotovo". Help highlights the required rows.

### Area 5: Problem solving

#### A5-L1-printer-offline · 5.1 · L1 · auto
- Phase 2: Mode `reset`. Critical: none. Solved: `printed` on a ready printer. PDF / fax / cancel → retry. Printing to the offline printer is not a try (as today: "Tiskárna neodpovídá", `offlineRetries++`, no `complete()`).
- retryText: "Zpráva zatím není vytištěná na papír. Zkuste to ještě jednou."
- **Mobile** (system print sheet over a document preview): document thumbnail; `SelectRow` "Tiskárna: {name}" with a status line (Offline / Připravená, as text); `OptionSheet` lists printers with status `note`s, plus "Uložit jako PDF" and "Fax"; `BottomBar` "Tisknout" + text button "Zrušit". Help highlights the printer row, the ready printer, "Tisknout".

#### A5-L2-adjust-setting · 5.2 · L2 · button
- Phase 2: Mode `keep`. Critical: none. Solved: the needed setting set, no unrelated changes (score 1).
- retryText: "Ještě to není podle vzkazu. Změňte jen to, co je ve vzkazu potřeba."
- **Mobile** ("Nastavení"): the colleague's note as a yellow sticky card at the top (text, signature); then `Section` "Zobrazení": "Velikost textu" (stepper − / + with the value as text, 100–200 %), `SwitchRow` "Tmavý režim", `SwitchRow` "Noční světlo"; `Section` "Psaní": `SwitchRow` "Diktování"; `Section` "Ostatní" with 2–3 unrelated switches (e.g. "Zvuk oznámení", "Automatický jas") that count as unrelated changes. Add `"mobile"` to the `methods` union. Shell "Hotovo". Mobile help per variant (add `helpMobile` to variants): zoom → "Zvětšete Velikost textu na 150 % a dejte Hotovo."; glare → "Zapněte Tmavý režim nebo Noční světlo a dejte Hotovo."; dictation → "Zapněte Diktování a dejte Hotovo."

#### A5-L3-nis-wont-load · 5.1 · L3 · auto (only when the NIS loads)
- Phase 2: Mode `keep` (it only completes when solved, so retries never happen). Critical: none. Solved: `nisLoaded`.
- retryText: "Zkuste to ještě jednou."
- **Extract first:** the environment logic (env state, actions log, `cluesChecked`, what loads when) is inside the 291-line desktop `Component.tsx`. Move all state transitions into a pure `logic.ts` (reducer `step(state, action, variant)`) with tests, used by **both** components. Do this before writing the mobile UI.
- **Mobile** (phone browser): `StatusStrip` shows the variant's state (✈ when airplane mode, Wi-Fi name, the clock text `wrongClock`); tapping it opens a "Rychlé nastavení" `BottomSheet`: `SwitchRow` "Režim Letadlo" (`toggleAirplane`), `ListRow` "Wi-Fi: {ssid}" → network `OptionSheet` (`openNetwork`, `connect:<ssid>`), `ListRow` "Datum a čas" → sheet with `SwitchRow` "Nastavit čas automaticky" (`openClock`, `toggleClockAuto`). Browser chrome: address bar with "nis.fnbrno.cz", ↻ reload (`reload`), a tabs button showing 2 tabs (NIS, Intranet → `intranetTab`), ⋮ menu [Restartovat prohlížeč (`restartBrowser`), Vymazat mezipaměť (`clearCache`)]. The error page body shows the variant `error` and a button "Zavolat helpdesk" (`helpdesk`, as desktop). Mobile help per variant: "…klepněte nahoře na stavový řádek…".

#### A5-L4-assistive-match · 5.2 · L4 · button
- Phase 2: Mode `keep`. Critical: none. Solved: every profile has only fitting tools (score 1).
- retryText: "U některého kolegy by pomohlo něco jiného. Přečtěte si znovu, co potřebuje."
- **Mobile**: one card per profile (name, need in one or two lines); assigned tools as `Chip`s with ✕; button "+ Přidat nástroj" → `BottomSheet` with all tools as `CheckRow`s (max 2 per profile, the oldest drops first, same as desktop `assign()`); shell "Hotovo". Help highlights the fitting tools inside the sheet.

## §3 Phase 7 procedure (per test, mobile)

1. Read the desktop `Component.tsx` and `score.ts`. If state transitions live inside the component (more than simple `setState` patches), move them into pure functions in `score.ts` or a new `logic.ts` first and make the desktop component use them; run its tests. Both layouts must produce the **same `State`** for the same actions, so `score()` and the results page work for both.
2. Create `MobileComponent.tsx`:
   ```tsx
   "use client";
   import type { TestComponentProps } from "../../test-types";
   import { MobileApp, AppBar, AppBody /* … */ } from "../../mock-mobile";
   import { Highlight } from "../../mock-os";
   import { initialState, score, type State } from "./score";
   import { VARIANTS } from "./variants";

   export default function MobileComponent({ variant, report, complete, disabled, helpActive, attempt }: TestComponentProps) {
     const v = VARIANTS[variant];
     const [state, setState] = useState<State>(initialState);
     useEffect(() => report(score(state, v)), [state, v, report]);
     // keep-mode tests: useRetryUnlock(attempt, () => setState(s => ({ ...s, saved: false })));
     return <MobileApp>…</MobileApp>;
   }
   ```
3. `definition.ts`: `mobile: { component: MobileComponent, help: …, hint: … }`. Override texts only where the desktop wording does not fit a phone: replace "klikněte/klik" by "klepněte", "přetáhněte" by "klepněte … a vyberte", remove screen positions that differ ("vpravo dole") and keyboard shortcuts ("Ctrl a +"). Variant-specific mobile help goes into the variant objects (`helpMobile`).
4. `details` must stay compatible with `result-detail.ts` `EXPLAIN[<id>]` (same keys). New method values (e.g. `"sheet"`, `"mobile"`) need a matching case if `EXPLAIN` prints the method.
5. Check in the sandbox at **Mobil 360×640, 390×844, 430×932**, every variant, every role skin: first screen understandable without scrolling, the main targets reachable with a thumb, no horizontal scroll, help highlights visible, the soft keyboard does not hide the field you type in, wrong try → note → continue, right try → "✓ Hotovo".
6. Add to `tests/definitions.test.ts` once all 20 are done: every test with `area !== 0` has `mobile.component`.
7. Commit per test: `tests: A1-L1 mobile`.

## §4 Phase 8: desktop polish audit (all 20)

Goal: the 20 desktop tests look like **one** familiar office computer. For each test, in the sandbox at 1366×768 and 1920×1080, every variant:

- [ ] Window chrome from `mock-os/layout.tsx` (`Screen`, `Window`, `MenuBar`, `StatusBar`); invented app names; title bar icon consistent.
- [ ] Inside the 960×600 frame: content text ≥ 15 px, secondary ≥ 13 px; buttons via `PcButton` (≥ 44 px); inputs via `controls.tsx`; no custom one-off colours outside the mock-OS palette (slate / sky / amber for help / emerald only for system "OK" states).
- [ ] Nothing overlaps or is clipped; nothing important hides below 600 px; the "Hotovo" button never covers content.
- [ ] Instruction: one action, ≤ 20 words; context in `hint`; texts formal "vy", no IT jargon, no "špatně".
- [ ] Help: highlights point at the right elements in every variant; the hint text matches what is highlighted.
- [ ] Retry note fits in the assignment bar (≤ 2 lines at 1366×768).
- [ ] Confirmations neutral (`SuccessFlash` after `04-mobile-kit.md` §6.4).
- [ ] Keyboard path works (Tab, Enter/Space, Escape closes dialogs); focus visible.
- [ ] Czech typography: non-breaking space after one-letter prepositions/conjunctions (v, s, k, z, o, u, a, i) in instructions and help (` `), en dash in ranges.
- [ ] Compare side by side with two sibling tests of the same area: spacing, fonts and window sizes consistent. Fix the outlier.

Record what you changed per test in the phase 8 progress entry. Commit per area: `tests: area 1 desktop polish`.
