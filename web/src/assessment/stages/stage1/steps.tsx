"use client";
// Stage 1 "Warm-Up" (docs/stages.md): seven single-focus Steps with the everyday basics of modern
// desktop apps, drawn big and simple: icon buttons with tooltips, a switch, the "⋯" menu,
// double-click, window buttons, a search box, scroll + drag. Radio buttons, checkboxes and lists
// are not here: the forms before Stage 1 already use them (docs/notes/2026-11-28-1608-jakub-stage1-desktop-basics.md).
// Each Step calls onDone once its state is right; every mouse action has a keyboard (and tap)
// way too. Nothing is scored or stored.
import { useEffect, useRef, useState, type ComponentType, type KeyboardEvent, type ReactNode } from "react";
import { DragDropProvider, Draggable, DropZone } from "../../mock-os";
import { FrameScaleContext } from "../../mock-os/frame-context";
import { matchesQuery } from "./match";

export interface StepProps {
  onDone: () => void;
}

export interface StepDef {
  title: string;
  titleMobile?: string;
  hint?: string;
  hintMobile?: string;
  /** Ms without success before the "Nápověda" button expands (a click, any time, shows the help and "Přeskočit krok"). */
  helpAfterMs: number;
  /** Plain practical advice: how to do it, never that something went wrong. */
  help: string;
  helpMobile?: string;
  component: ComponentType<StepProps>;
}

// ---------- icons (inline, no icon font or CDN) ----------

const ICONS = {
  save: "M5 3h11l3 3v13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2Z M8 3v5h7V3 M8 21v-7h8v7",
  print: "M7 9V3h10v6 M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2 M7 14h10v7H7Z",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z M20 20l-4-4",
  settings:
    "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 14H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 3.1V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z",
  bell: "M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9 M10.3 21a1.9 1.9 0 0 0 3.4 0",
  dots: "M5 12h.01 M12 12h.01 M19 12h.01",
  file: "M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z M14 3v6h6",
  folder: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z",
  image: "M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z M8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z M21 15l-5-5L5 20",
  download: "M12 3v12 M7 10l5 5 5-5 M5 21h14",
  minimize: "M6 12h12",
  maximize: "M6 6h12v12H6Z",
  close: "M6 6l12 12 M18 6L6 18",
} as const;

function Icon({ name, className = "size-8", strokeWidth = 2 }: { name: keyof typeof ICONS; className?: string; strokeWidth?: number }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      <path d={ICONS[name]} />
    </svg>
  );
}

/** Dark label under a button, on hover and on keyboard focus (the button's own name is its aria-label). */
function Tooltip({ children }: { children: ReactNode }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute top-full left-1/2 z-10 mt-2 -translate-x-1/2 rounded-lg bg-ink px-3 py-1.5 text-base font-medium whitespace-nowrap text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
    >
      {children}
    </span>
  );
}

const PANEL = "rounded-2xl border-2 border-line-strong bg-surface shadow-[0_8px_30px_rgba(0,0,0,0.06)]";

// ---------- 1. icon toolbar ----------

const TOOLS = [
  { id: "save", label: "Uložit" },
  { id: "print", label: "Tisk" },
  { id: "search", label: "Hledat" },
  { id: "settings", label: "Nastavení" },
] as const;

/** 1. Icon-only buttons, as in every modern app: hovering shows the name. */
function ToolbarStep({ onDone }: StepProps) {
  return (
    <div className={`${PANEL} flex gap-3 p-3`} role="toolbar" aria-label="Nástroje">
      {TOOLS.map((t) => (
        <button
          key={t.id}
          type="button"
          aria-label={t.label}
          onClick={() => t.id === "print" && onDone()}
          className="group relative flex size-20 items-center justify-center rounded-xl text-ink transition-colors hover:bg-accent-soft focus-visible:bg-accent-soft"
        >
          <Icon name={t.id} className="size-10" />
          <Tooltip>{t.label}</Tooltip>
        </button>
      ))}
    </div>
  );
}

// ---------- 2. switch ----------

/** 2. A settings switch; its state is also written out, not only shown by colour and position. */
function SwitchStep({ onDone }: StepProps) {
  const [on, setOn] = useState(false);
  const toggle = () => {
    setOn(!on);
    if (!on) onDone();
  };
  return (
    <div className={`${PANEL} flex w-[min(30rem,100%)] items-center gap-4 px-6 py-5`}>
      <Icon name="bell" className="size-9 shrink-0 text-ink-muted" />
      <span id="notif-label" className="flex-1 text-2xl font-medium">
        Oznámení
      </span>
      <span aria-hidden className="w-24 text-right text-lg text-ink-muted">
        {on ? "Zapnuto" : "Vypnuto"}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-labelledby="notif-label"
        onClick={toggle}
        className={`relative h-11 w-20 shrink-0 rounded-full border-2 transition-colors ${on ? "border-accent bg-accent" : "border-line-strong bg-canvas"}`}
      >
        <span
          className={`absolute top-1/2 size-7 -translate-y-1/2 rounded-full transition-all ${on ? "left-[calc(100%-2.0rem)] bg-white" : "left-1 bg-line-strong"}`}
        />
      </button>
    </div>
  );
}

// ---------- 3. "⋯" menu ----------

const MENU_ITEMS = ["Otevřít", "Sdílet", "Přejmenovat"] as const;

/** 3. The "⋯" button that hides more options. Arrows move in the menu, Esc closes it. */
function MenuStep({ onDone }: StepProps) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (!open) return;
    items.current[0]?.focus();
    const away = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  const onMenuKey = (e: KeyboardEvent) => {
    const i = items.current.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const n = MENU_ITEMS.length;
      items.current[(i + (e.key === "ArrowDown" ? 1 : n - 1)) % n]?.focus();
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div ref={box} className={`${PANEL} relative flex w-[min(32rem,100%)] items-center gap-4 px-6 py-5`}>
      <Icon name="file" className="size-9 shrink-0 text-ink-muted" />
      <span className="flex-1 text-2xl font-medium">Zpráva o pacientovi</span>
      <button
        type="button"
        aria-label="Další možnosti"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={`group relative flex size-14 shrink-0 items-center justify-center rounded-xl transition-colors hover:bg-accent-soft ${open ? "bg-accent-soft" : ""}`}
      >
        <Icon name="dots" className="size-9" strokeWidth={3.5} />
        {!open && <Tooltip>Další možnosti</Tooltip>}
      </button>
      {open && (
        <div role="menu" aria-label="Další možnosti" onKeyDown={onMenuKey} className={`${PANEL} absolute top-full right-4 z-20 mt-2 flex w-60 flex-col p-2`}>
          {MENU_ITEMS.map((label, i) => (
            <button
              key={label}
              ref={(el) => {
                items.current[i] = el;
              }}
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                if (label === "Sdílet") onDone();
              }}
              className="min-h-13 rounded-xl px-4 text-left text-xl hover:bg-accent-soft focus-visible:bg-accent-soft"
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------- 4. double-click ----------

const DESKTOP = [
  { id: "obrazky", label: "Obrázky", icon: "image" },
  { id: "dokumenty", label: "Dokumenty", icon: "folder" },
  { id: "stazene", label: "Stažené soubory", icon: "download" },
] as const;
/** Two clicks this close count as a double-click: generous on purpose (the system default is 500 ms). */
const DOUBLE_CLICK_MS = 700;

/** 4. One click selects an icon, a double-click opens it. Enter opens too; two taps work on touch. */
function DoubleClickStep({ onDone }: StepProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [opened, setOpened] = useState(false);
  const last = useRef({ id: "", at: 0 });

  const open = (id: string) => {
    if (id !== "dokumenty") return;
    setOpened(true);
    onDone();
  };
  const click = (id: string, now: number) => {
    setSelected(id);
    if (last.current.id === id && now - last.current.at < DOUBLE_CLICK_MS) open(id);
    last.current = { id, at: now };
  };

  return (
    <div className="relative flex h-72 w-[min(36rem,100%)] items-start gap-4 rounded-2xl border-2 border-line-strong bg-canvas p-5">
      {DESKTOP.map((d) => (
        <button
          key={d.id}
          type="button"
          onClick={(e) => click(d.id, e.timeStamp)}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            setSelected(d.id);
            open(d.id);
          }}
          aria-pressed={selected === d.id}
          className={`flex w-36 flex-col items-center gap-2 rounded-xl border-2 p-3 text-lg leading-tight select-none ${
            selected === d.id ? "border-accent bg-accent-soft" : "border-transparent hover:bg-surface"
          }`}
        >
          <Icon name={d.icon} className="size-14 text-accent" strokeWidth={1.6} />
          {d.label}
        </button>
      ))}
      {opened && (
        <div className={`${PANEL} absolute inset-x-8 top-10 bottom-6 flex flex-col overflow-hidden transition-opacity starting:opacity-0`}>
          <div className="flex items-center gap-2 border-b border-line bg-canvas px-4 py-2 text-lg font-semibold">
            <Icon name="folder" className="size-6 text-accent" />
            Dokumenty
          </div>
          <div className="flex flex-1 items-center justify-center text-xl text-ink-muted">Složka je otevřená.</div>
        </div>
      )}
    </div>
  );
}

// ---------- 5. window buttons ----------

const NOTES = ["Nákup: mléko, chléb", "Zavolat na recepci", "Porada ve čtvrtek v 9:00"];

/** 5. The three buttons of a window. Minimise and maximise work too, only closing finishes. */
function WindowStep({ onDone }: StepProps) {
  const [minimized, setMinimized] = useState(false);
  const [maximized, setMaximized] = useState(false);
  const [closed, setClosed] = useState(false);
  const btn = "group relative flex h-12 w-14 items-center justify-center transition-colors";

  return (
    <div className="relative flex h-80 w-[min(38rem,100%)] flex-col rounded-2xl border-2 border-line-strong bg-canvas">
      <div className="relative flex-1">
        {!closed && !minimized && (
          <div
            className={`${PANEL} absolute flex flex-col overflow-hidden transition-all ${maximized ? "inset-0 rounded-b-none" : "inset-x-10 top-6 bottom-6"}`}
          >
            <div className="flex items-center border-b border-line bg-canvas pl-4 text-lg font-semibold">
              <span className="flex-1">Poznámky</span>
              <button type="button" aria-label="Minimalizovat" onClick={() => setMinimized(true)} className={`${btn} hover:bg-line`}>
                <Icon name="minimize" className="size-6" />
                <Tooltip>Minimalizovat</Tooltip>
              </button>
              <button type="button" aria-label={maximized ? "Obnovit" : "Maximalizovat"} onClick={() => setMaximized(!maximized)} className={`${btn} hover:bg-line`}>
                <Icon name="maximize" className="size-5" />
                <Tooltip>{maximized ? "Obnovit" : "Maximalizovat"}</Tooltip>
              </button>
              <button
                type="button"
                aria-label="Zavřít"
                onClick={() => {
                  setClosed(true);
                  onDone();
                }}
                className={`${btn} hover:bg-attention hover:text-white`}
              >
                <Icon name="close" className="size-6" />
                <Tooltip>Zavřít</Tooltip>
              </button>
            </div>
            <ul className="flex-1 space-y-2 px-5 py-4 text-lg">
              {NOTES.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </div>
        )}
        {closed && <p className="flex h-full items-center justify-center text-xl text-ink-muted">Okno je zavřené.</p>}
      </div>
      {/* Taskbar: a minimised window comes back from here. */}
      <div className="flex h-14 shrink-0 items-center gap-2 rounded-b-2xl border-t border-line bg-surface px-3">
        {!closed && (
          <button
            type="button"
            onClick={() => setMinimized(false)}
            className={`flex min-h-11 items-center gap-2 rounded-lg px-3 text-base ${minimized ? "hover:bg-accent-soft" : "bg-accent-soft"}`}
          >
            <Icon name="file" className="size-5" />
            Poznámky
          </button>
        )}
      </div>
    </div>
  );
}

// ---------- 6. search box ----------

const APP_NAME = "Kalkulačka";

/** 6. Click into the search box (no autofocus on purpose), type, press Enter (or the button). */
function SearchStep({ onDone }: StepProps) {
  const [text, setText] = useState("");
  const [found, setFound] = useState(false);
  const [note, setNote] = useState<string>();
  const submit = () => {
    if (matchesQuery(text, APP_NAME)) {
      setFound(true);
      setNote(undefined);
      onDone();
    } else if (text.trim()) {
      setNote(`Zkontrolujte, že je v políčku napsáno ${APP_NAME}.`);
    }
  };
  return (
    <div className="flex w-[min(34rem,100%)] flex-col gap-4">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="flex h-18 items-center gap-3 rounded-full border-2 border-line-strong bg-surface pr-2 pl-6 focus-within:border-accent focus-within:ring-4 focus-within:ring-accent/20"
      >
        <Icon name="search" className="size-7 shrink-0 text-ink-muted" />
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="Hledat"
          placeholder="Hledat"
          autoComplete="off"
          spellCheck={false}
          className="min-w-0 flex-1 bg-transparent text-2xl outline-none placeholder:text-ink-muted"
        />
        <button type="submit" className="min-h-13 shrink-0 rounded-full bg-accent px-6 text-lg font-semibold text-white hover:bg-accent-strong">
          Hledat
        </button>
      </form>
      <div className="min-h-16">
        {found ? (
          <div className={`${PANEL} flex items-center gap-3 px-5 py-3 text-xl`}>
            <span aria-hidden className="flex size-10 items-center justify-center rounded-lg bg-accent-soft text-lg font-bold text-accent-strong">
              =
            </span>
            {APP_NAME}
            <span className="text-base text-ink-muted">aplikace</span>
          </div>
        ) : (
          note && (
            <p role="status" className="px-6 text-lg text-ink-muted">
              {note}
            </p>
          )
        )}
      </div>
    </div>
  );
}

// ---------- 7. scroll + drag ----------

const FILES = ["Rozpis služeb.xlsx", "Objednávka.docx", "Školení BOZP.pdf", "Fotka oddělení.jpg", "Pozvánka.docx", "Telefony.xlsx", "Zpráva.pdf"];
const TARGET_FILE = "Zpráva.pdf";

/** 7. Scroll the file list to the last file and drag it (or tap it, then the folder) into the folder. */
function FileDragStep({ onDone }: StepProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [el, setEl] = useState<HTMLDivElement | null>(null);
  const [moved, setMoved] = useState(false);
  const setFrame = (node: HTMLDivElement | null) => {
    ref.current = node;
    setEl(node);
  };
  const onDrop = (item: string, zone: string) => {
    if (item === "file" && zone === "folder" && !moved) {
      setMoved(true);
      onDone();
    }
  };
  const row = "flex min-h-14 items-center gap-3 rounded-xl px-3 text-xl";
  return (
    <FrameScaleContext.Provider value={{ scale: 1, frameRef: ref, frame: el }}>
      <div ref={setFrame} className="relative flex w-full flex-wrap items-center justify-center gap-4 sm:gap-8">
        <DragDropProvider onDrop={onDrop} disabled={moved}>
          <div tabIndex={0} aria-label="Soubory" className={`${PANEL} h-64 w-full max-w-80 overflow-y-auto p-2`}>
            {FILES.map((f) =>
              f === TARGET_FILE ? (
                !moved && (
                  <Draggable key={f} id="file" className="rounded-xl">
                    <span className={`${row} bg-accent-soft font-semibold`}>
                      <Icon name="file" className="size-7 shrink-0 text-accent" />
                      {f}
                    </span>
                  </Draggable>
                )
              ) : (
                <div key={f} className={`${row} text-ink-muted`}>
                  <Icon name="file" className="size-7 shrink-0" />
                  {f}
                </div>
              ),
            )}
          </div>
          <DropZone id="folder">
            <div
              className={`flex h-44 w-52 flex-col items-center justify-center gap-2 rounded-2xl border-4 border-dashed text-xl ${
                moved ? "border-ok bg-ok-soft" : "border-line-strong"
              }`}
            >
              <Icon name="folder" className="size-16 text-accent" strokeWidth={1.6} />
              Dokumenty
              {moved && <span className="text-base text-ok">{TARGET_FILE}</span>}
            </div>
          </DropZone>
        </DragDropProvider>
      </div>
    </FrameScaleContext.Provider>
  );
}

// ---------- the list ----------

export const STAGE1_STEPS: StepDef[] = [
  {
    title: "Klikněte na tlačítko Tisk.",
    hint: "Když na tlačítko najedete myší, ukáže se jeho název.",
    helpAfterMs: 15_000,
    help: "Tlačítka mají jen obrázky. Pomalu přejeďte myší po každém z nich a počkejte, až se pod ním ukáže nápis. U nápisu Tisk klikněte.",
    component: ToolbarStep,
  },
  {
    title: "Zapněte oznámení.",
    helpAfterMs: 12_000,
    help: "Vpravo je vypínač, kulatý přepínač. Klikněte na něj. Když je zapnutý, je barevný a vedle něj stojí Zapnuto.",
    component: SwitchStep,
  },
  {
    title: "Otevřete nabídku ⋯ a vyberte Sdílet.",
    hint: "Tři tečky skrývají další možnosti.",
    helpAfterMs: 15_000,
    help: "Klikněte na tři tečky vpravo vedle názvu zprávy. Otevře se krátká nabídka. V ní klikněte na Sdílet.",
    component: MenuStep,
  },
  {
    title: "Otevřete složku Dokumenty dvojklikem.",
    hint: "Dvojklik: dvakrát rychle za sebou klikněte levým tlačítkem.",
    helpAfterMs: 18_000,
    help: "Najeďte myší na složku Dokumenty a dvakrát rychle za sebou klikněte, aniž byste myší pohnuli. Jedno kliknutí složku jen označí.",
    component: DoubleClickStep,
  },
  {
    title: "Zavřete okno Poznámky.",
    hint: "Tlačítka okna jsou vpravo nahoře.",
    helpAfterMs: 15_000,
    help: "Vpravo nahoře v okně jsou tři tlačítka. Zavírá to poslední, s křížkem ×. Kdyby okno zmizelo dolů, klikněte dole na Poznámky.",
    component: WindowStep,
  },
  {
    title: `Klepněte do hledání, napište ${APP_NAME} a stiskněte Enter.`,
    helpAfterMs: 20_000,
    help: `Nejdřív klikněte do bílého políčka s lupou. Až v něm bliká svislá čárka, napište ${APP_NAME}. Potom stiskněte klávesu Enter, nebo klikněte na Hledat.`,
    component: SearchStep,
  },
  {
    title: `Přesuňte soubor ${TARGET_FILE} do složky Dokumenty.`,
    hint: "Soubor je na konci seznamu. Přetáhněte ho na složku.",
    helpAfterMs: 20_000,
    help: `Najeďte myší na seznam a otočte kolečkem myši, až uvidíte ${TARGET_FILE}. Pak ho přetáhněte na složku. Nebo klikněte na soubor a potom na složku.`,
    component: FileDragStep,
  },
];
