"use client";
// Core phone-app layout blocks: semi iOS 18 / Android Material You chrome, no decorative icons.
import type { ButtonHTMLAttributes, ReactNode } from "react";

export function MobileApp({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative flex size-full flex-col overflow-hidden bg-[#f2f4f7] text-slate-900 ${className}`}>
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">{children}</div>
      <div aria-hidden className="flex h-4 shrink-0 items-center justify-center bg-white/85">
        <span className="h-1 w-28 rounded-full bg-slate-900/20" />
      </div>
    </div>
  );
}

export function StatusStrip({
  time = "07:42",
  wifi,
  airplane = false,
  battery = 86,
  onTap,
  helpId,
}: {
  time?: string;
  wifi?: string | false;
  airplane?: boolean;
  battery?: number;
  onTap?: () => void;
  helpId?: string;
}) {
  const netStatus = airplane ? "Letadlo" : wifi ? wifi : "Offline";
  const netDot = airplane ? "bg-amber-500" : wifi ? "bg-emerald-500" : "bg-slate-400";

  const inner = (
    <div className="flex w-full items-center justify-between text-xs font-semibold tracking-tight">
      <span className="tabular-nums text-slate-900">{time}</span>
      <span className="flex items-center gap-2.5">
        <span className="inline-flex items-center gap-1.5 text-slate-700">
          <span aria-hidden className={`size-1.5 rounded-full ${netDot}`} />
          <span className="max-w-28 truncate">{netStatus}</span>
        </span>
        <span className="inline-flex items-center gap-1 tabular-nums text-slate-700">
          <span aria-hidden className="inline-flex h-2.5 w-4.5 items-center rounded-[3px] border border-slate-400 p-[1px]">
            <span className="h-full rounded-[1px] bg-slate-700" style={{ width: `${Math.max(10, Math.min(100, battery))}%` }} />
          </span>
          <span>{battery} %</span>
        </span>
      </span>
    </div>
  );

  if (onTap) {
    return (
      <button
        type="button"
        data-help-id={helpId}
        onClick={onTap}
        aria-label="Stavový řádek – otevřít rychlé nastavení"
        className="flex min-h-11 shrink-0 items-center border-b border-slate-200/80 bg-white/85 px-4 text-slate-800 backdrop-blur-md transition-colors active:bg-slate-200/70"
      >
        {inner}
      </button>
    );
  }
  return (
    <div
      data-help-id={helpId}
      className="flex h-7 shrink-0 items-center border-b border-slate-200/80 bg-white/85 px-4 text-slate-800 backdrop-blur-md"
    >
      {inner}
    </div>
  );
}

export function AppBar({
  title,
  subtitle,
  onBack,
  actions,
  helpId,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  actions?: ReactNode;
  helpId?: string;
}) {
  return (
    <header
      data-help-id={helpId}
      className="flex min-h-14 shrink-0 items-center gap-2 border-b border-slate-200/80 bg-white/88 px-3 backdrop-blur-md"
    >
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-11 shrink-0 items-center rounded-xl px-2.5 text-sm font-semibold text-sky-700 transition-colors active:bg-slate-100"
        >
          Zpět
        </button>
      )}
      <div className="min-w-0 flex-1 pl-1">
        <h2 className="truncate text-lg leading-tight font-semibold tracking-tight text-slate-900">{title}</h2>
        {subtitle && <p className="truncate text-sm text-slate-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-1.5">{actions}</div>}
    </header>
  );
}

export function AppBody({ children, padded = false }: { children: ReactNode; padded?: boolean }) {
  return (
    <div className={`min-h-0 flex-1 overflow-y-auto overscroll-contain ${padded ? "p-3.5" : "pb-4"}`}>
      {children}
    </div>
  );
}

export function BottomBar({ children }: { children: ReactNode }) {
  return (
    <div className="shrink-0 border-t border-slate-200/80 bg-white/92 px-4 py-2.5 backdrop-blur-md">
      {children}
    </div>
  );
}

export function Section({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="mt-3 first:mt-2">
      {title && (
        <h3 className="px-5 pt-1 pb-1.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
          {title}
        </h3>
      )}
      <div className="mx-3 divide-y divide-slate-100 overflow-hidden rounded-2xl bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-slate-900/6">
        {children}
      </div>
    </section>
  );
}

export function PrimaryButton({
  tone = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: "primary" | "secondary" }) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl px-4 text-base font-semibold transition-all duration-150 active:scale-[0.985] disabled:opacity-40 ${
        tone === "primary"
          ? "bg-sky-600 text-white shadow-xs hover:bg-sky-700 active:bg-sky-700"
          : "border border-slate-300/90 bg-white text-slate-900 shadow-2xs active:bg-slate-100"
      } ${className}`}
      {...props}
    />
  );
}

export function IconButton({
  label,
  icon,
  onClick,
  disabled,
  helpId,
}: {
  label: string;
  icon: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  helpId?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      data-help-id={helpId}
      disabled={disabled}
      onClick={onClick}
      className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl px-2.5 text-sm font-semibold text-sky-700 transition-all duration-150 active:scale-95 active:bg-slate-100 disabled:opacity-40"
    >
      {icon}
    </button>
  );
}

export function Segmented({
  options,
  value,
  onChange,
}: {
  options: { value: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div role="tablist" className="mx-3 my-2 grid grid-flow-col gap-1 rounded-xl bg-slate-200/75 p-1">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.value)}
            className={`min-h-11 rounded-lg px-3 text-sm font-medium transition-all duration-150 ${
              active ? "bg-white font-semibold text-slate-900 shadow-xs" : "text-slate-600"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function Toast({ show, text }: { show: boolean; text: string }) {
  if (!show) return null;
  return (
    <div role="status" className="pointer-events-none absolute inset-x-4 bottom-18 z-40 flex justify-center">
      <div className="os-pop-in rounded-2xl bg-slate-900/92 px-4 py-3 text-center text-base font-medium text-white shadow-xl backdrop-blur-md">
        {text}
      </div>
    </div>
  );
}
