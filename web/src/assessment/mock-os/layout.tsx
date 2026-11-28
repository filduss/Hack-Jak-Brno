"use client";
// Layout pieces of the fake PC: semi Windows 11 / macOS Sonoma desktop, frosted taskbar, clean windows & dialogs.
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
  startMenu?: { id: string; label: string; icon?: ReactNode }[];
  onStartItem?: (id: string) => void;
  onStartOpenChange?: (open: boolean) => void;
  wallpaper?: "plain" | "hospital";
  /** Keys: "start", "clock", "network", "item:<startMenuItemId>" → badge label of a <Highlight>. */
  helpTargets?: Partial<Record<string, string>>;
  /** Extra taskbar content (e.g. a minimised window button), between start and tray. */
  taskbarItems?: ReactNode;
}

const NETWORK_DOT = {
  wifi: "bg-emerald-500",
  airplane: "bg-amber-500",
  offline: "bg-red-500",
  guest: "bg-sky-500",
} as const;
const NETWORK_LABEL = {
  wifi: "Wi-Fi",
  airplane: "Letadlo",
  offline: "Offline",
  guest: "Host",
} as const;
const NETWORK_TEXT = {
  wifi: "Wi-Fi",
  airplane: "Režim letadlo",
  offline: "Bez připojení",
  guest: "Hostující Wi-Fi",
} as const;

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
    <div className={`absolute inset-0 overflow-hidden ${wallpaper === "hospital" ? "os-hospital-bg" : "os-desktop-bg"}`}>
      <div className="absolute inset-x-0 top-0 overflow-hidden" style={{ bottom: taskbar ? 44 : 0 }}>
        {children}
      </div>
      {taskbar && (
        <div className="absolute inset-x-0 bottom-0 z-20 flex h-11 items-center gap-2 border-t border-slate-900/10 bg-white/80 px-2.5 text-slate-800 shadow-[0_-2px_18px_rgba(15,23,42,0.08)] backdrop-blur-md">
          {startMenu && (
            <Highlight active={!!help("start")} label={help("start")} className="flex h-full items-center">
              <button
                type="button"
                data-help-id="start"
                aria-label="Start"
                aria-expanded={open}
                onClick={() => setMenu(!open)}
                className={`flex h-9 min-w-11 items-center justify-center rounded-lg border px-3 text-sm font-semibold transition-all duration-150 active:scale-[0.97] ${
                  open
                    ? "border-sky-600 bg-sky-600 text-white shadow-xs"
                    : "border-slate-300/80 bg-white/90 text-slate-800 shadow-2xs hover:bg-white"
                }`}
              >
                Start
              </button>
            </Highlight>
          )}
          <div className="flex flex-1 items-center gap-1.5">{taskbarItems}</div>
          <Highlight active={!!help("network")} label={help("network")} className="flex h-full items-center">
            <button
              type="button"
              data-help-id="network"
              aria-label={`Síť: ${NETWORK_TEXT[network]}`}
              onClick={onNetworkClick}
              className="flex h-9 min-w-11 items-center justify-center gap-2 rounded-lg px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-900/6 active:bg-slate-900/10"
            >
              <span aria-hidden className={`size-2 rounded-full ${NETWORK_DOT[network]}`} />
              <span>{NETWORK_LABEL[network]}</span>
              <span className="sr-only">{NETWORK_TEXT[network]}</span>
            </button>
          </Highlight>
          <Highlight active={!!help("clock")} label={help("clock")} className="flex h-full items-center">
            <button
              type="button"
              data-help-id="clock"
              onClick={onClockClick}
              className="h-9 min-w-11 rounded-lg px-2.5 text-xs font-medium whitespace-pre tabular-nums text-slate-800 transition-colors hover:bg-slate-900/6 active:bg-slate-900/10"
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
          className="os-pop-in absolute bottom-12 left-2.5 z-30 w-56 overflow-hidden rounded-2xl border border-slate-900/12 bg-white/95 p-1.5 text-slate-900 shadow-[0_16px_40px_rgba(15,23,42,0.18)] backdrop-blur-xl"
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
                className="flex h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-[15px] font-medium text-slate-800 transition-colors hover:bg-sky-600 hover:text-white focus:bg-sky-600 focus:text-white"
              >
                {it.icon}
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
    <div className={`h-6 shrink-0 truncate border-t border-slate-200/90 bg-slate-50 px-3 text-xs leading-6 text-slate-600 ${className}`}>
      {text || " "}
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
  onMaximize?: () => void;
  onClose?: () => void;
  titleExtra?: ReactNode;
  statusBar?: boolean;
  className?: string;
  children: ReactNode;
}

export function Window({
  title,
  x,
  y,
  width,
  height,
  menu,
  onMinimize,
  onMaximize,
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
        className={`os-window-in absolute flex flex-col overflow-hidden bg-white ${
          filled
            ? "inset-0"
            : "rounded-xl border border-slate-900/12 shadow-[0_20px_50px_rgba(15,23,42,0.16),0_2px_6px_rgba(15,23,42,0.06)]"
        } ${className}`}
        style={filled ? undefined : { left: x ?? 0, top: y ?? 0, width, height }}
      >
        <header className="flex h-10 shrink-0 items-center gap-3 border-b border-slate-200/90 bg-gradient-to-b from-slate-50 to-slate-100/80 px-3 text-slate-800">
          <span aria-hidden className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-slate-300" />
            <span className="size-2.5 rounded-full bg-slate-300" />
            <span className="size-2.5 rounded-full bg-slate-300" />
          </span>
          <h2 className="flex-1 truncate text-sm font-semibold tracking-tight text-slate-800">{title}</h2>
          {titleExtra}
          {onMinimize && (
            <button
              type="button"
              aria-label="Minimalizovat"
              onClick={onMinimize}
              className="h-8 min-w-9 rounded-md text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-200/80"
            >
              —
            </button>
          )}
          {onMaximize && (
            <button
              type="button"
              aria-label="Maximalizovat"
              onClick={onMaximize}
              className="inline-flex h-8 min-w-9 items-center justify-center rounded-md text-slate-600 transition-colors hover:bg-slate-200/80"
            >
              <span aria-hidden className="size-3 rounded-[2px] border-2 border-current" />
            </button>
          )}
          {onClose && (
            <button
              type="button"
              aria-label="Zavřít"
              onClick={onClose}
              className="h-8 min-w-9 rounded-md text-base font-medium text-slate-600 transition-colors hover:bg-red-600 hover:text-white"
            >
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
      className="os-backdrop-in absolute inset-0 z-40 flex items-center justify-center bg-slate-950/30 backdrop-blur-[2px]"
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
        className="os-pop-in max-h-[550px] overflow-auto rounded-2xl border border-slate-900/12 bg-white shadow-[0_24px_60px_rgba(15,23,42,0.24)]"
      >
        <div className="flex h-11 items-center border-b border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-800">
          <span className="flex-1">{title}</span>
          {onClose && (
            <button
              type="button"
              data-dialog-close
              aria-label="Zavřít"
              onClick={onClose}
              className="h-8 min-w-9 rounded-md text-base text-slate-600 transition-colors hover:bg-slate-200/80"
            >
              ×
            </button>
          )}
        </div>
        <div className="p-4">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-slate-200/90 bg-slate-50/80 p-3">{footer}</div>}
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
    <div ref={ref} role="menubar" onKeyDown={onKey} className="relative z-20 flex h-9 shrink-0 items-center gap-0.5 border-b border-slate-200/90 bg-slate-50/90 px-2 text-sm">
      {menus.map((m) => (
        <div key={m.id} className="relative">
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={openId === m.id}
            onClick={() => setOpenId(openId === m.id ? null : m.id)}
            className={`h-7 min-w-11 rounded-md px-3 font-medium transition-colors ${
              openId === m.id ? "bg-slate-200/80 text-slate-900" : "text-slate-700 hover:bg-slate-200/60"
            }`}
          >
            {m.label}
          </button>
          {openId === m.id && (
            <div role="menu" data-menu={m.id} className="os-pop-in absolute top-8 left-0 z-30 w-56 rounded-xl border border-slate-900/12 bg-white/95 p-1 shadow-xl backdrop-blur-lg">
              {m.items.map((it) => (
                <button
                  key={it.id}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpenId(null);
                    onSelect(m.id, it.id);
                  }}
                  className="flex h-9 w-full items-center gap-2 rounded-lg px-2.5 text-left text-slate-800 transition-colors hover:bg-sky-600 hover:text-white focus:bg-sky-600 focus:text-white"
                >
                  <span className="w-4 font-semibold">{it.checked ? "✓" : ""}</span>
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
