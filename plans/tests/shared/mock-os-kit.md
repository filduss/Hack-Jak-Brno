> **Superseded (2026-11-28):** scoring, timing, help and flow are now defined in `plans/round-tests/`. The task specs below are still the source for scenario intent and DigComp mapping.

# Mock-OS kit (`web/src/assessment/mock-os/`)

Shared "fake PC" building blocks. Tests compose these and must not re-implement them. All are `"use client"`, styled with Tailwind, Czech labels, neutral Windows-like look (no copy of any real product's branding or logos). Build a piece when the first test needs it; keep props exactly as below so other tests can rely on them.

General rules for every kit component:
- Interactive elements are real `<button>`s (or have `role`, `tabIndex={0}` and Enter/Space handlers).
- Minimum hit area 44×44 px.
- Accept `disabled?: boolean` where interactive; when true ignore input.
- Accept `data-help-id` passthrough (`...rest` on the root element) so tests can target elements for `HelpPointer`.

## 0. `frame-context.ts`

```ts
export const FrameScaleContext = createContext<{ scale: number; frameRef: RefObject<HTMLDivElement | null> }>({ scale: 1, frameRef: { current: null } });
/** Convert a client (viewport) point to frame coordinates (960×600 space). */
export function toFramePoint(clientX: number, clientY: number, frame: HTMLElement, scale: number) {
  const r = frame.getBoundingClientRect();
  return { x: (clientX - r.left) / scale, y: (clientY - r.top) / scale };
}
```

## 1. Layout

### `Screen`
```ts
interface ScreenProps {
  children: ReactNode;
  taskbar?: boolean;                 // default true
  clock?: string;                    // e.g. "10:42  27. 11. 2026"
  network?: "wifi" | "airplane" | "offline" | "guest";   // taskbar icon: 📶 / ✈ / ⚠ / 📶ᴴ
  onClockClick?: () => void;
  onNetworkClick?: () => void;
  startMenu?: { id: string; label: string; icon: string }[];  // if provided, a ⊞ start button opens a menu
  onStartItem?: (id: string) => void;
  onStartOpenChange?: (open: boolean) => void;
  wallpaper?: "plain" | "hospital";  // plain grey-blue gradient default
  /** Help support: Screen wraps these internal elements in <Highlight active label={value}>.
   *  Keys: "start" (start button), "clock", "network", or "item:<startMenuItemId>". */
  helpTargets?: Partial<Record<string, string>>;
}
```
960×600, taskbar 40 px at the bottom. Start menu: a panel above the start button listing items as buttons; Escape closes; arrow keys move focus. Internal elements also get `data-help-id` values `"start"`, `"clock"`, `"network"`, `"item-<id>"` so `HelpPointer` can target them.

### `Window`
```ts
interface WindowProps {
  title: string; icon?: string;
  x?: number; y?: number; width?: number; height?: number;   // default: fills Screen above taskbar
  menu?: ReactNode;                     // optional menu bar under the title bar
  onMinimize?: () => void; onClose?: () => void;            // buttons shown only if handlers exist
  titleExtra?: ReactNode;               // e.g. a ⚙ button in the title bar
  className?: string; children: ReactNode;
}
```

### `Dialog`
```ts
interface DialogProps { open: boolean; title: string; children: ReactNode; footer?: ReactNode; width?: number; onClose?: () => void }
```
Rendered absolutely inside the frame (not a portal to `document.body`, otherwise it escapes the scaled frame). Dim backdrop within the frame. Focus the first focusable element on open.

### `MenuBar` and `Menu`
```ts
interface MenuBarProps { menus: { id: string; label: string; items: { id: string; label: string; checked?: boolean }[] }[]; onSelect: (menuId: string, itemId: string) => void }
```
Click opens a dropdown; Escape closes; keyboard arrows.

## 2. Form controls

```ts
Toggle   { label: string; checked: boolean; onChange(v: boolean): void; disabled?: boolean; description?: string }
Select   { label: string; value: string; options: { value: string; label: string }[]; onChange(v: string): void; disabled?: boolean }
Slider   { label: string; min: number; max: number; step: number; value: number; unit?: string; onChange(v: number): void }
Checkbox { label: string; checked: boolean; onChange(v: boolean): void }
TextInput{ label?: string; value: string; onChange(v: string): void; placeholder?: string; onEnter?(): void; inputMode?: string; autoFocus?: boolean }
```
Use native `<input>`/`<select>` under the hood (accessibility for free). Toggle shows "zapnuto"/"vypnuto" text next to the switch (not colour-only).

`SettingsPanel { title: string; children: ReactNode }` is just a styled vertical list container with row dividers.

## 3. Drag and drop (`drag.tsx`)

Own implementation, because the frame is CSS-scaled. Two ways to move an item, both always available:
- **drag:** pointer down on a `Draggable`, move ≥ 5 frame px, release over a `DropZone`;
- **pick & place:** click (or Enter/Space) on a `Draggable` → it becomes *picked* (raised, dashed outline, label „vybráno“); then click (or Enter/Space) on a `DropZone` → drop. Escape or clicking the picked item again cancels.

```ts
interface DragDropProviderProps {
  onDrop: (itemId: string, zoneId: string) => void;
  disabled?: boolean;
  children: ReactNode;
}
interface DraggableProps { id: string; children: ReactNode; className?: string; disabled?: boolean; "data-help-id"?: string }
interface DropZoneProps  { id: string; children?: ReactNode; className?: string; accepts?: (itemId: string) => boolean; "data-help-id"?: string }
```

Implementation notes:
- Context holds `{ pickedId, dragging: { id, x, y } | null, overZoneId }`.
- `Draggable` root: `<div role="button" tabIndex={0} aria-pressed={picked} style={{ touchAction: "none" }}>`. `onPointerDown`: record start point, `setPointerCapture`. `onPointerMove`: if moved > 5 px (in frame coords via `toFramePoint`) → `dragging` with current frame coords; find the zone under the pointer with `document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-dropzone]")` and store `overZoneId`. `onPointerUp`: if dragging and `overZoneId` → `onDrop(id, overZoneId)`; if not dragging (it was a click) → toggle picked. Always clear dragging.
- While dragging, render a **ghost** (a semi-transparent copy of the children) absolutely positioned inside the frame at the frame coordinates, `pointer-events: none`, `z-index: 50`. The original stays in place at 40 % opacity.
- `DropZone` root: `<div data-dropzone={id} role="button" tabIndex={pickedId ? 0 : -1}>`; outline when `overZoneId === id` or when something is picked (`border-dashed`, text „Sem“ badge). Click/Enter while `pickedId` → `onDrop(pickedId, id)`, clear picked.
- `accepts` false → no highlight and no drop.

## 4. Help visuals (`help.tsx`)

### `Highlight`
```ts
interface HighlightProps { active: boolean; label?: string; children: ReactNode; className?: string; shape?: "rect" | "round" }
```
When `active`: wrap children in a `relative` container with an absolutely positioned overlay: 3 px **dashed** amber outline offset by 4 px, gentle pulse (`animate-pulse`, disabled under `motion-reduce:`), plus a small badge with `label` (default „Sem“) at the top-right. `aria-describedby` points to the badge text. Children stay fully interactive (overlay has `pointer-events: none`).

### `HelpPointer`
```ts
interface HelpPointerProps { active: boolean; fromHelpId: string; toHelpId: string; label?: string }
```
When `active`: finds `[data-help-id=from]` and `[data-help-id=to]` inside `frameRef`, converts their centres to frame coordinates, and renders a 👆 (or SVG hand) absolutely positioned that animates from → to over 1.2 s, pauses 0.4 s, repeats (CSS keyframes with custom properties or `requestAnimationFrame`). Draw a dashed arrow line between the points underneath. Under `prefers-reduced-motion`: no animation, just the arrow and the hand at the target. Recompute positions on `ResizeObserver` of the frame and when the elements change (pass a `deps` array or re-query every 500 ms while active; cheap enough).

## 5. Files

```ts
FileTile   { id: string; name: string; kind: "pdf" | "xlsx" | "docx" | "pptx" | "zip" | "img" | "other"; selected?: boolean; onClick?(): void }   // icon by kind + name, 2 lines max
FolderTile { id: string; name: string; badge?: number }    // 📁 + name; usually wrapped in a DropZone by the test
FilePicker { open: boolean; title?: string; files: { id: string; name: string; kind: FileTile["kind"]; date?: string }[]; onPick(id: string): void; onCancel(): void }
```
`FilePicker` is a `Dialog` with a list (arrow keys + Enter pick, double-click picks).

## 6. Mail

```ts
interface MailMessage { id: string; fromName: string; fromAddress: string; to?: string; subject: string; date: string; body: ReactNode; attachments?: { id: string; name: string }[]; unread?: boolean }

MailList    { messages: MailMessage[]; selectedId?: string; onSelect?(id: string): void; highlightIds?: string[] }   // highlightIds: rows get a coloured left bar + "✓" (used by A3-L3 preview)
MailView    { message: MailMessage; actions?: { id: string; label: string; icon?: string; tone?: "danger" | "default" }[]; onAction?(id: string): void; onAttachmentClick?(id: string): void; onSenderReveal?(): void }
SenderLabel { name: string; address: string; onReveal?(): void }   // shows name; on hover OR focus shows a tooltip with the address; calls onReveal once
SafeLink    { text: string; realUrl: string; onOpen(): void; onReveal?(): void }   // <a href="#">; hover/focus writes realUrl into the window's StatusBar; click → preventDefault + onOpen
StatusBar   // context-driven bottom line of a Window, shows the hovered link URL
RecipientInput { chips: { id: string; label: string }[]; suggestions: { id: string; label: string }[]; onAdd(id: string): void; onRemove(id: string): void; label: string }
// typing filters suggestions (case/diacritics-insensitive); Enter adds the first match; chips have × buttons
AttachmentChip { name: string; onRemove?(): void }
```
`MailView` toolbar actions render as buttons above the message.

## 7. Chat

```ts
ChatLayout { conversations: { id: string; name: string; last?: string }[]; activeId: string; onSelect?(id: string): void; children: ReactNode }  // left list + right pane
ChatMessage { from: string; time: string; text?: string; attachment?: string; mine?: boolean }
Composer { value: string; onChange(v: string): void; attachments: { id: string; name: string }[]; onAttachClick(): void; onRemoveAttachment(id: string): void; onSend(): void; sendDisabled?: boolean; attachHelpId?: string; sendHelpId?: string }
```

## 8. Fake apps

```ts
NisWindow {
  title?: string;                               // default "NIS – Nemocniční informační systém"
  patient?: { name: string; born: string; id: string; ward: string };
  tabs?: string[]; activeTab?: string;
  fontScale?: number;                           // 1 = 100 %
  theme?: "light" | "dark" | "night";           // night = warm tint
  highContrast?: boolean;
  menu?: ReactNode; titleExtra?: ReactNode;
  onMinimize?(): void; onClose?(): void;
  children: ReactNode;
}
BrowserWindow { tabs: { id: string; title: string }[]; activeTabId: string; onTabChange?(id: string): void; url: string; onReload?(): void; children: ReactNode }
ErrorPage { icon: string; title: string; detail: string; code?: string }   // browser-style error page content
PhoneMock { children: ReactNode }   // 260×520 phone outline positioned by the caller
```
`NisWindow` uses an invented product look: blue header band with "NIS", patient banner (name, born, ID, ward), tab strip. Never a real vendor's UI.

## 9. Feedback helpers

```ts
SuccessFlash { show: boolean; text: string }   // centred toast inside the frame, used for end-of-task feedback like "Odesláno"
```

## 10. Mock data (`web/src/assessment/mock-data/`)

```ts
// people.ts — invented names; do not use names of real FN Brno staff
export const PATIENTS = [
  { name: "Jan Horák", born: "1948", id: "P-48213", ward: "INT-A" },
  { name: "Karel Kratochvíl", born: "1946", id: "P-46087", ward: "INT-A" },
  { name: "Věra Šindelářová", born: "1952", id: "P-52230", ward: "CHIR" },
  { name: "Miroslav Beneš", born: "1939", id: "P-39144", ward: "GER" },
];
export const STAFF = {
  marie: { name: "Marie Dvořáková", title: "staniční sestra", email: "marie.dvorakova@fnbrno.cz" },
  petr:  { name: "MUDr. Petr Malý", title: "lékař", email: "petr.maly@fnbrno.cz" },
  jana:  { name: "Bc. Jana Svobodová", title: "sestra", email: "jana.svobodova@fnbrno.cz" },
  tomas: { name: "Ing. Tomáš Novotný", title: "IT", email: "tomas.novotny@fnbrno.cz" },
  eva:   { name: "Mgr. Eva Králová", title: "projektová manažerka NIS", email: "eva.kralova@fnbrno.cz" },
};
```
External or malicious addresses always use the reserved `.example` TLD (e.g. `podpora@fnbrno-helpdesk.example`), so they can never point to a real domain.
