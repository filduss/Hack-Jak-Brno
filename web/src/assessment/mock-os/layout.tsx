"use client";
// Layout pieces of the fake PC: clean Windows-style desktop, taskbar, windows & dialogs.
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

function StartLogo({ className = "size-4.5" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className={`shrink-0 ${className}`} fill="currentColor">
      <rect x="1" y="1" width="6.5" height="6.5" rx="0.5" />
      <rect x="8.5" y="1" width="6.5" height="6.5" rx="0.5" />
      <rect x="1" y="8.5" width="6.5" height="6.5" rx="0.5" />
      <rect x="8.5" y="8.5" width="6.5" height="6.5" rx="0.5" />
    </svg>
  );
}

function NetworkIcon({ kind }: { kind: "wifi" | "airplane" | "offline" | "guest" }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 16"
      className="size-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {kind === "airplane" ? (
        <path d="M13.5 12.5L9.5 7l2-2c.8-.8 1-1.8.6-2.1-.3-.3-1.3-.1-2.1.7l-2 2-5.5-4-.8.8 4 5-2 2H2l-.6.6 2.2 1.2 1.2 2.2.6-.6v-1.7l2-2 5 4 .8-.8z" />
      ) : kind === "offline" ? (
        <>
          <circle cx="8" cy="8" r="5.5" className="text-[#b53d2e]" />
          <path d="M4.5 11.5l7-7" className="text-[#b53d2e]" />
        </>
      ) : (
        <>
          <path d="M2.5 6.2a8 8 0 0 1 11 0" className={kind === "guest" ? "text-accent" : ""} />
          <path d="M4.8 9a4.8 4.8 0 0 1 6.4 0" className={kind === "guest" ? "text-accent" : ""} />
          <circle cx="8" cy="12" r="1" fill="currentColor" stroke="none" className={kind === "guest" ? "text-accent" : ""} />
        </>
      )}
    </svg>
  );
}

function CaptionIcon({ kind }: { kind: "minimize" | "maximize" | "close" }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 12 12"
      className="size-3 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {kind === "minimize" ? (
        <path d="M2 6h8" />
      ) : kind === "maximize" ? (
        <rect x="2" y="2" width="8" height="8" rx="0.5" />
      ) : (
        <path d="M2.5 2.5l7 7M9.5 2.5l-7 7" />
      )}
    </svg>
  );
}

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

  const [clockTime, clockDate] = clock.split(/\s{2,}/);

  return (
    <div className={`os-windows absolute inset-0 overflow-hidden ${wallpaper === "hospital" ? "os-hospital-bg" : "os-desktop-bg"}`}>
      <div className="absolute inset-x-0 top-0 overflow-hidden" style={{ bottom: taskbar ? 44 : 0 }}>
        {children}
      </div>
      {taskbar && (
        <div className="absolute inset-x-0 bottom-0 z-20 flex h-11 items-center gap-1.5 border-t border-line bg-[#f4f2ec]/92 px-1.5 text-ink backdrop-blur-md">
          {startMenu ? (
            <Highlight active={!!help("start")} label={help("start")} className="flex h-full items-center">
              <button
                type="button"
                data-help-id="start"
                aria-label="Start"
                title="Start"
                aria-expanded={open}
                onClick={() => setMenu(!open)}
                className={`flex h-9 w-11 items-center justify-center rounded-sm transition-colors active:scale-[0.97] ${
                  open
                    ? "bg-accent text-white shadow-2xs"
                    : "text-accent hover:bg-ink/7 active:bg-ink/12"
                }`}
              >
                <StartLogo className="size-4.5" />
              </button>
            </Highlight>
          ) : (
            <span aria-hidden className="flex h-9 w-11 items-center justify-center text-accent/85">
              <StartLogo className="size-4.5" />
            </span>
          )}
          <div className="flex flex-1 items-center gap-1">{taskbarItems}</div>
          <Highlight active={!!help("network")} label={help("network")} className="flex h-full items-center">
            <button
              type="button"
              data-help-id="network"
              aria-label={`Síť: ${NETWORK_TEXT[network]}`}
              onClick={onNetworkClick}
              className="flex h-9 min-w-11 items-center justify-center gap-1.5 rounded-sm px-2 text-xs font-medium text-ink transition-colors hover:bg-ink/6 active:bg-ink/10"
            >
              <NetworkIcon kind={network} />
              <span>{NETWORK_LABEL[network]}</span>
              <span className="sr-only">{NETWORK_TEXT[network]}</span>
            </button>
          </Highlight>
          <Highlight active={!!help("clock")} label={help("clock")} className="flex h-full items-center">
            <button
              type="button"
              data-help-id="clock"
              onClick={onClockClick}
              className="flex h-9 min-w-11 flex-col items-end justify-center rounded-sm px-2 text-right text-ink tabular-nums transition-colors hover:bg-ink/6 active:bg-ink/10"
            >
              {clockDate ? (
                <>
                  <span className="text-xs leading-tight font-medium">{clockTime}</span>
                  <span className="text-[11px] leading-tight text-ink-muted">{clockDate}</span>
                </>
              ) : (
                <span className="text-xs font-medium whitespace-pre">{clock}</span>
              )}
            </button>
          </Highlight>
          <span aria-hidden className="ml-0.5 h-6 w-1 border-l border-line" />
        </div>
      )}
      {open && startMenu && (
        <div
          ref={menuRef}
          role="menu"
          onKeyDown={onMenuKey}
          className="os-pop-in absolute bottom-12 left-1.5 z-30 w-56 overflow-hidden rounded-lg border border-line bg-[#faf9f6]/97 p-1.5 text-ink shadow-[0_12px_32px_rgba(29,29,31,0.14)] backdrop-blur-xl"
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
                className="flex h-11 w-full items-center gap-3 rounded-md px-3 text-left text-[15px] font-medium text-ink transition-colors hover:bg-accent hover:text-white focus:bg-accent focus:text-white"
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
    <div className={`h-6 shrink-0 truncate border-t border-line bg-canvas px-3 text-xs leading-6 text-ink-muted ${className}`}>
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
        className={`os-window-in absolute flex flex-col overflow-hidden bg-surface ${
          filled
            ? "inset-0"
            : "rounded-lg border border-line-strong/55 shadow-[0_14px_36px_rgba(29,29,31,0.12),0_1px_3px_rgba(29,29,31,0.06)]"
        } ${className}`}
        style={filled ? undefined : { left: x ?? 0, top: y ?? 0, width, height }}
      >
        <header className="flex h-10 shrink-0 items-center gap-2 border-b border-line bg-canvas pl-3.5 text-ink">
          <h2 className="flex-1 truncate text-[13px] font-medium text-ink">{title}</h2>
          {titleExtra && <div className="mr-1 flex shrink-0 items-center">{titleExtra}</div>}
          <div className="flex h-full shrink-0 items-stretch">
            {onMinimize ? (
              <button
                type="button"
                aria-label="Minimalizovat"
                onClick={onMinimize}
                className="inline-flex h-full w-11 items-center justify-center text-ink-muted transition-colors hover:bg-ink/7 hover:text-ink"
              >
                <CaptionIcon kind="minimize" />
              </button>
            ) : (
              <span aria-hidden className="inline-flex h-full w-11 items-center justify-center text-ink-muted/35">
                <CaptionIcon kind="minimize" />
              </span>
            )}
            {onMaximize ? (
              <button
                type="button"
                aria-label="Maximalizovat"
                onClick={onMaximize}
                className="inline-flex h-full w-11 items-center justify-center text-ink-muted transition-colors hover:bg-ink/7 hover:text-ink"
              >
                <CaptionIcon kind="maximize" />
              </button>
            ) : (
              <span aria-hidden className="inline-flex h-full w-11 items-center justify-center text-ink-muted/35">
                <CaptionIcon kind="maximize" />
              </span>
            )}
            {onClose ? (
              <button
                type="button"
                aria-label="Zavřít"
                onClick={onClose}
                className="inline-flex h-full w-11 items-center justify-center text-ink-muted transition-colors hover:bg-[#b53d2e] hover:text-white"
              >
                <CaptionIcon kind="close" />
              </button>
            ) : (
              <span aria-hidden className="inline-flex h-full w-11 items-center justify-center text-ink-muted/35">
                <CaptionIcon kind="close" />
              </span>
            )}
          </div>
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
      className="os-backdrop-in absolute inset-0 z-40 flex items-center justify-center bg-ink/25 backdrop-blur-[2px]"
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
        className="os-pop-in max-h-[550px] overflow-auto rounded-lg border border-line-strong/55 bg-surface shadow-[0_20px_50px_rgba(29,29,31,0.18)]"
      >
        <div className="flex h-10 items-center border-b border-line bg-canvas pl-4 text-sm font-semibold text-ink">
          <span className="flex-1">{title}</span>
          {onClose && (
            <button
              type="button"
              data-dialog-close
              aria-label="Zavřít"
              onClick={onClose}
              className="inline-flex h-full w-11 items-center justify-center text-ink-muted transition-colors hover:bg-[#b53d2e] hover:text-white"
            >
              <CaptionIcon kind="close" />
            </button>
          )}
        </div>
        <div className="p-4">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-line bg-canvas p-3">{footer}</div>}
      </div>
    </div>,
    frame,
  );
}

/* ───────────── MenuBar ───────────── */

interface MenuBarProps {
  /** A menu with `action` is a plain menubar button (no dropdown), e.g. „Nastavení“ opening a panel. */
  menus: { id: string; label: string; items: { id: string; label: string; checked?: boolean }[]; action?: () => void }[];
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
    <div ref={ref} role="menubar" onKeyDown={onKey} className="relative z-20 flex h-9 shrink-0 items-center gap-0.5 border-b border-line bg-surface px-1.5 text-sm">
      {menus.map((m) => (
        <div key={m.id} className="relative">
          <button
            type="button"
            aria-haspopup={m.action ? undefined : "menu"}
            aria-expanded={m.action ? undefined : openId === m.id}
            onClick={() => {
              if (m.action) {
                setOpenId(null);
                m.action();
              } else setOpenId(openId === m.id ? null : m.id);
            }}
            className={`h-7 min-w-11 rounded-md px-3 font-medium transition-colors ${
              openId === m.id ? "bg-slate-200/80 text-slate-900" : "text-slate-700 hover:bg-slate-200/60"
            }`}
          >
            {m.label}
          </button>
          {openId === m.id && (
            <div role="menu" data-menu={m.id} className="os-pop-in absolute top-8 left-0 z-30 w-56 rounded-md border border-line bg-surface p-1 shadow-[0_8px_24px_rgba(29,29,31,0.14)]">
              {m.items.map((it) => (
                <button
                  key={it.id}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpenId(null);
                    onSelect(m.id, it.id);
                  }}
                  className="flex h-9 w-full items-center gap-2 rounded-sm px-2.5 text-left text-ink transition-colors hover:bg-accent hover:text-white focus:bg-accent focus:text-white"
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
