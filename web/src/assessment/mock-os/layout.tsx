"use client";
// Layout pieces of the fake PC: Screen (desktop + taskbar + start menu), Window, Dialog, MenuBar.
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { FrameScaleContext } from "./frame-context";
import { Highlight } from "./help";

/* ───────────── Screen ───────────── */

interface ScreenProps {
  children: ReactNode;
  taskbar?: boolean;
  clock?: string;
  network?: "wifi" | "airplane" | "offline" | "guest";
  onClockClick?: () => void;
  onNetworkClick?: () => void;
  startMenu?: { id: string; label: string; icon: string }[];
  onStartItem?: (id: string) => void;
  onStartOpenChange?: (open: boolean) => void;
  wallpaper?: "plain" | "hospital";
  /** Keys: "start", "clock", "network", "item:<startMenuItemId>" → badge label of a <Highlight>. */
  helpTargets?: Partial<Record<string, string>>;
  /** Extra taskbar content (e.g. a minimised window button), between start and tray. */
  taskbarItems?: ReactNode;
}

const NETWORK_ICON = { wifi: "📶", airplane: "✈", offline: "⚠", guest: "📶ᴴ" } as const;
const NETWORK_TEXT = { wifi: "Wi-Fi", airplane: "Režim letadlo", offline: "Bez připojení", guest: "Hostující Wi-Fi" } as const;

export function Screen({
  children,
  taskbar = true,
  clock = "10:42  27. 11. 2026",
  network = "wifi",
  onClockClick,
  onNetworkClick,
  startMenu,
  onStartItem,
  onStartOpenChange,
  wallpaper = "plain",
  helpTargets,
  taskbarItems,
}: ScreenProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const setMenu = (v: boolean) => {
    setOpen(v);
    onStartOpenChange?.(v);
  };
  const help = (k: string) => helpTargets?.[k];

  useEffect(() => {
    if (open) menuRef.current?.querySelector<HTMLElement>("button")?.focus();
  }, [open]);

  const onMenuKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      setMenu(false);
      return;
    }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const items = [...(menuRef.current?.querySelectorAll<HTMLElement>("button") ?? [])];
    const i = items.indexOf(document.activeElement as HTMLElement);
    const n = e.key === "ArrowDown" ? (i + 1) % items.length : (i - 1 + items.length) % items.length;
    items[n]?.focus();
  };

  return (
    <div
      className={`absolute inset-0 overflow-hidden ${
        wallpaper === "hospital" ? "bg-gradient-to-br from-teal-100 to-sky-200" : "bg-gradient-to-br from-slate-300 to-sky-300"
      }`}
    >
      <div className="absolute inset-x-0 top-0 overflow-hidden" style={{ bottom: taskbar ? 40 : 0 }}>
        {children}
      </div>
      {taskbar && (
        <div className="absolute inset-x-0 bottom-0 z-20 flex h-10 items-center gap-2 border-t border-slate-600 bg-slate-800 px-1 text-white">
          {startMenu && (
            <Highlight active={!!help("start")} label={help("start")} className="h-full">
              <button
                type="button"
                data-help-id="start"
                aria-label="Start"
                aria-expanded={open}
                onClick={() => setMenu(!open)}
                className="flex h-10 min-w-11 items-center justify-center rounded px-2 text-xl hover:bg-slate-600"
              >
                ⊞
              </button>
            </Highlight>
          )}
          <div className="flex flex-1 items-center gap-1">{taskbarItems}</div>
          <Highlight active={!!help("network")} label={help("network")} className="h-full">
            <button
              type="button"
              data-help-id="network"
              aria-label={`Síť: ${NETWORK_TEXT[network]}`}
              onClick={onNetworkClick}
              className="flex h-10 min-w-11 items-center justify-center gap-1 rounded px-2 text-sm hover:bg-slate-600"
            >
              <span aria-hidden>{NETWORK_ICON[network]}</span>
              <span className="sr-only">{NETWORK_TEXT[network]}</span>
            </button>
          </Highlight>
          <Highlight active={!!help("clock")} label={help("clock")} className="h-full">
            <button
              type="button"
              data-help-id="clock"
              onClick={onClockClick}
              className="h-10 min-w-11 rounded px-2 text-xs whitespace-pre hover:bg-slate-600"
            >
              {clock}
            </button>
          </Highlight>
        </div>
      )}
      {open && startMenu && (
        <div
          ref={menuRef}
          role="menu"
          onKeyDown={onMenuKey}
          className="absolute bottom-10 left-1 z-30 w-60 rounded-t-lg border border-slate-500 bg-slate-100 p-1 text-slate-900 shadow-xl"
        >
          {startMenu.map((it) => (
            <Highlight key={it.id} active={!!help(`item:${it.id}`)} label={help(`item:${it.id}`)}>
              <button
                type="button"
                role="menuitem"
                data-help-id={`item-${it.id}`}
                onClick={() => {
                  setMenu(false);
                  onStartItem?.(it.id);
                }}
                className="flex h-11 w-full items-center gap-3 rounded px-3 text-left text-base hover:bg-sky-200 focus:bg-sky-200"
              >
                <span aria-hidden className="w-6 text-center">
                  {it.icon}
                </span>
                {it.label}
              </button>
            </Highlight>
          ))}
        </div>
      )}
    </div>
  );
}

/* ───────────── Window ───────────── */

const StatusCtx = createContext<{ text: string; set(t: string): void }>({ text: "", set: () => {} });
export const useStatus = () => useContext(StatusCtx);

/** Bottom line of a Window; shows the URL of the hovered SafeLink. */
export function StatusBar({ className = "" }: { className?: string }) {
  const { text } = useStatus();
  return (
    <div className={`h-6 shrink-0 truncate border-t border-slate-300 bg-slate-100 px-2 text-xs leading-6 text-slate-700 ${className}`}>
      {text || " "}
    </div>
  );
}

interface WindowProps {
  title: string;
  icon?: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  menu?: ReactNode;
  onMinimize?: () => void;
  onClose?: () => void;
  titleExtra?: ReactNode;
  statusBar?: boolean;
  className?: string;
  children: ReactNode;
}

export function Window({
  title,
  icon,
  x,
  y,
  width,
  height,
  menu,
  onMinimize,
  onClose,
  titleExtra,
  statusBar = false,
  className = "",
  children,
}: WindowProps) {
  const [status, setStatus] = useState("");
  const filled = x === undefined && y === undefined && width === undefined && height === undefined;
  return (
    <StatusCtx.Provider value={{ text: status, set: setStatus }}>
      <section
        aria-label={title}
        className={`absolute flex flex-col overflow-hidden border border-slate-500 bg-white shadow-lg ${className}`}
        style={filled ? { inset: 0 } : { left: x ?? 0, top: y ?? 0, width, height }}
      >
        <header className="flex h-10 shrink-0 items-center gap-2 bg-slate-700 pl-3 text-white">
          {icon && <span aria-hidden>{icon}</span>}
          <h2 className="flex-1 truncate text-sm font-semibold">{title}</h2>
          {titleExtra}
          {onMinimize && (
            <button type="button" aria-label="Minimalizovat" onClick={onMinimize} className="h-10 w-11 text-lg hover:bg-slate-500">
              _
            </button>
          )}
          {onClose && (
            <button type="button" aria-label="Zavřít" onClick={onClose} className="h-10 w-11 text-lg hover:bg-red-600">
              ×
            </button>
          )}
        </header>
        {menu}
        <div className="relative min-h-0 flex-1">{children}</div>
        {statusBar && <StatusBar />}
      </section>
    </StatusCtx.Provider>
  );
}

/* ───────────── Dialog ───────────── */

interface DialogProps {
  open: boolean;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  width?: number;
  onClose?: () => void;
}

/** Portalled into the (scaled) frame, never to document.body. */
export function Dialog({ open, title, children, footer, width = 480, onClose }: DialogProps) {
  const { frame } = useContext(FrameScaleContext);
  const boxRef = useRef<HTMLDivElement>(null);
  const shown = open && frame !== null;
  useEffect(() => {
    if (!shown) return;
    boxRef.current?.querySelector<HTMLElement>("select, input, button:not([data-dialog-close])")?.focus();
  }, [shown]);

  if (!shown) return null;
  return createPortal(
    <div
      className="absolute inset-0 z-40 flex items-center justify-center bg-black/40"
      onKeyDown={(e) => {
        if (e.key === "Escape" && onClose) {
          e.stopPropagation();
          onClose();
        }
      }}
    >
      <div
        ref={boxRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        style={{ width }}
        className="max-h-[560px] overflow-auto rounded-lg border border-slate-500 bg-white shadow-2xl"
      >
        <div className="flex h-10 items-center bg-slate-700 px-3 text-sm font-semibold text-white">
          <span className="flex-1">{title}</span>
          {onClose && (
            <button type="button" data-dialog-close aria-label="Zavřít" onClick={onClose} className="h-10 w-11 text-lg hover:bg-slate-500">
              ×
            </button>
          )}
        </div>
        <div className="p-4">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 p-3">{footer}</div>}
      </div>
    </div>,
    frame,
  );
}

/* ───────────── MenuBar ───────────── */

interface MenuBarProps {
  menus: { id: string; label: string; items: { id: string; label: string; checked?: boolean }[] }[];
  onSelect: (menuId: string, itemId: string) => void;
}

export function MenuBar({ menus, onSelect }: MenuBarProps) {
  const [openId, setOpenId] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!openId) return;
    ref.current?.querySelector<HTMLElement>(`[data-menu="${openId}"] [role=menuitem]`)?.focus();
  }, [openId]);
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      setOpenId(null);
      return;
    }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const items = [...(ref.current?.querySelectorAll<HTMLElement>(`[data-menu="${openId}"] [role=menuitem]`) ?? [])];
    const i = items.indexOf(document.activeElement as HTMLElement);
    items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
  };
  return (
    <div ref={ref} role="menubar" onKeyDown={onKey} className="relative z-20 flex h-9 shrink-0 border-b border-slate-300 bg-slate-100 text-sm">
      {menus.map((m) => (
        <div key={m.id} className="relative">
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={openId === m.id}
            onClick={() => setOpenId(openId === m.id ? null : m.id)}
            className="h-9 min-w-11 px-3 hover:bg-slate-200"
          >
            {m.label}
          </button>
          {openId === m.id && (
            <div role="menu" data-menu={m.id} className="absolute top-9 left-0 z-30 w-56 rounded border border-slate-400 bg-white py-1 shadow-lg">
              {m.items.map((it) => (
                <button
                  key={it.id}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpenId(null);
                    onSelect(m.id, it.id);
                  }}
                  className="flex h-9 w-full items-center gap-2 px-3 text-left hover:bg-sky-100 focus:bg-sky-100"
                >
                  <span className="w-4">{it.checked ? "✓" : ""}</span>
                  {it.label}
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
