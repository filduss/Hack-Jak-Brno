# Phase 6: the mobile kit (`web/src/assessment/mock-mobile/`)

Goal: a small set of phone-app building blocks so the 20 mobile tests look like **one** ordinary, familiar phone, are quick to build, and meet the touch rules. Build the kit **before** any mobile test, together with a kitchen-sink dev page.

## 6.1 Visual language (read before coding)

The mobile test fills the app area of `MobileStageLayout` on the person's **real phone**. It is not a drawn phone inside a phone: no fake bezel, no notch, no home indicator. It is one app screen.

- **Familiar, generic:** the common ground of Android and iOS apps: a top app bar with back arrow and title, list rows with dividers, bottom sheets with a grab handle, a floating or bottom primary button, switches, chips. **No** Apple or Google logos, icons, fonts, product names (no "Gmail", "WhatsApp", "Teams"); the hospital apps are invented: "NIS", "Pošta", "Zprávy", "Soubory", "Dokumenty FN", "Nastavení", "Schůzky", "Tisk".
- **Palette inside the app area = the desktop mock-OS palette** (`mock-os/*`): `bg-white`, text `text-slate-900` / `text-slate-600`, dividers `border-slate-200`, primary `bg-sky-700 text-white` (pressed `bg-sky-800`), focus ring `outline-sky-700`, danger only for system meaning `text-red-700`. The shell around it (assignment card, buttons) uses the app tokens from `globals.css`. This mirrors today's desktop tests, where the mock PC has its own look.
- **Type:** system font (inherit). App bar title `text-lg font-semibold`; row title `text-base` (16 px; never smaller for content), secondary `text-sm text-slate-600`.
- **Sizes:** rows `min-h-14` (56 px); icon buttons `size-12` (48 px); primary buttons `min-h-12 w-full rounded-xl`; gaps `px-4`. Every tappable thing ≥ 44×44 px.
- **Icons:** inline SVG (stroke 2, 24 px, `currentColor`) in `mock-mobile/icons.tsx`: back, more (⋮), close, search, attach, send, check, chevron-right, chevron-down, lock, user, wifi, airplane, clock, printer, folder, file, settings, phone, chat, mail, plus, trash, flag, arrow-up, arrow-down. Emoji only where the desktop tests already use them as content (file kinds), never as UI icons.
- **Motion:** sheets slide up 200 ms (`motion-safe:` only), no other animation.
- **No hover-only content**; `active:` styles for touch feedback.

## 6.2 Components (all `"use client"`, exported from `mock-mobile/index.ts`)

| Component | Props (TypeScript) | Notes |
|---|---|---|
| `MobileApp` | `{ children; className? }` | `relative flex size-full flex-col overflow-hidden bg-white text-slate-900`. Root of every mobile test. |
| `StatusStrip` | `{ time?: string; wifi?: string \| false; airplane?: boolean; battery?: number; onTap?(); helpId? }` | 28 px strip with the mock phone status (needed by A5-L3). Default time "07:42". Tappable when `onTap` (opens quick settings). Most tests omit it. |
| `AppBar` | `{ title: string; subtitle?; onBack?(); actions?: ReactNode; helpId? }` | 56 px, white, bottom border; back arrow `size-12` when `onBack`. |
| `AppBody` | `{ children; padded? }` | `min-h-0 flex-1 overflow-y-auto overscroll-contain`. The only scrolling part. |
| `BottomBar` | `{ children }` | sticky bottom area inside the app (e.g. a "Uložit" button, a composer, mail actions); `border-t bg-white px-4 py-2`. |
| `Section` | `{ title?: string; children }` | group header `text-sm font-semibold uppercase tracking-wide text-slate-600 px-4 pt-4 pb-1`. |
| `ListRow` | `{ title; subtitle?; leading?; trailing?; onClick?; selected?; disabled?; helpId?; ariaLabel? }` | `min-h-14`, full-width `<button>` when clickable, chevron optional via `trailing`. |
| `SwitchRow` | `{ label; description?; checked; onChange(v); disabled?; helpId? }` | `role="switch"` checkbox, visible state text "zapnuto/vypnuto" (meaning not by colour), like desktop `Toggle`. |
| `SelectRow` | `{ label; value: string; options: {value; label; note?}[]; onChange(v); helpId? }` | row showing current value + chevron; tap opens `OptionSheet`. |
| `CheckRow` | `{ label; checked; onChange(v); description? }` | checkbox row 56 px. |
| `OptionSheet` | `{ open; title; options: {value; label; note?; badge?}[]; value?; onPick(v); onClose() }` | bottom sheet with radio-like rows; closes on pick. |
| `BottomSheet` | `{ open; title?; onClose(); children }` | grab handle, title, `max-h-[75%]`, own scroll, dim backdrop **inside the app area only** (`bg-slate-900/30`), close on backdrop tap and Escape, focus trap light (focus first button). |
| `ActionSheet` | `{ open; title?; actions: {id; label; icon?; tone?: "default" \| "danger"; helpId?}[]; onAction(id); onClose() }` | list of actions + "Zrušit". |
| `Chip` | `{ label; onRemove?(); selected?; onClick?; helpId? }` | 36 px visual, 44 px hit area (use padding/`before:` hit box). Remove button has `aria-label="Odebrat {label}"`. |
| `SearchField` | `{ value; onChange(v); placeholder; onSubmit?(); helpId? }` | uses `MobileInput`. |
| `MobileInput` | `InputHTMLAttributes & { label?: string; helpId? }` | `min-h-12 text-base` (16 px stops iOS zoom), on focus `scrollIntoView({ block: "nearest" })` after 300 ms so the keyboard does not hide it. |
| `Segmented` | `{ options: {value; label}[]; value; onChange(v) }` | tabs inside a screen (e.g. "Výsledky / Shrnutí AI"), `role="tablist"`. |
| `PrimaryButton` | `ButtonHTMLAttributes & { tone?: "primary" \| "secondary" }` | `min-h-12 w-full rounded-xl text-base font-semibold`. |
| `IconButton` | `{ label: string; icon: ReactNode; onClick; helpId? }` | `size-12`, `aria-label`. |
| `Toast` | `{ show: boolean; text: string }` | neutral system message at the bottom of the app (`bg-slate-800 text-white`), used instead of `SuccessFlash` (see 6.4). |
| `ChatThread`, `ChatBubble`, `ChatComposer` | mirror `mock-os/chat.tsx` API | bubbles max 80 % width; composer with attach + send `IconButton`s. |
| `MailListMobile`, `MailRead` | mirror `mock-os/mail.tsx` types (`MailMessage`) | read view with sender row (tap reveals address), body, attachment chips, `BottomBar` with actions. |
| `FileRowMobile` | `{ name; kind: FileKind; meta?; onClick?; trailing? }` | reuse `fileIcon` from `mock-os/files.tsx`. |

`helpId` → rendered as `data-help-id`, so `HelpPointer` from `mock-os/help.tsx` can point at it.

## 6.3 Reuse from the desktop kit (do not duplicate)

- `Highlight`, `HelpPointer`, `HelpOutline` (`mock-os/help.tsx`): work unchanged because the mobile frame provides `FrameScaleContext` with `scale: 1` (see `02-shell.md` 5.4). Check that the "Sem" badge of `Highlight` is not clipped at the screen edge (`-right-2`); if it is, add a prop `badgeSide?: "left" | "right"`.
- `DragDropProvider`, `Draggable`, `DropZone` (`mock-os/drag.tsx`): support touch (pointer events, `touch-action: none`) and tap-then-tap. On mobile, prefer **tap-based** interactions (sheets, buttons); use drag only where dragging is the natural phone gesture (reordering, A1-L4), and always keep the tap path.
- `MiniChart` (`mock-os/MiniChart.tsx`): give it a `width` prop if it has a fixed width; on mobile it must fit `100%` of a 320 px screen.
- `fileIcon`, types from `mock-os/files.tsx` and `mock-os/mail.tsx`.

## 6.4 Change for both layouts: neutral confirmations

`SuccessFlash` (desktop) shows a **green ✓** after any action ("✓ Přesunuto"), even a wrong one. With retries this reads as "correct" right before the retry note says otherwise. Change it to a neutral system confirmation: `bg-slate-800 text-white`, no ✓, same text. Do this in phase 2 if possible (it is one file), otherwise here. The mobile `Toast` uses the same neutral look.

## 6.5 Kitchen-sink dev page

`web/src/app/assessment/dev/mobile-kit/page.tsx` (dev only, same production guard as the sandbox): shows every component in three phone boxes side by side (360×640, 390×844, 430×932) with sample data: an app bar + list, a settings screen with switches and selects, an open bottom sheet, an action sheet, a chat, a mail read view, a search field. Link it from `/assessment/dev`.

## 6.6 Done when

- [ ] All components exist, typed, exported; each tappable target ≥ 44 px (check in devtools).
- [ ] Kitchen-sink page looks like one coherent, ordinary phone app in all three sizes; nothing overflows horizontally at 360 px.
- [ ] Sheets: open/close by button, backdrop tap and Escape; focus moves into the sheet and back.
- [ ] `tsc`, `lint`, `npm test` green. Commit: `mock-mobile: phone app kit and dev page`.
