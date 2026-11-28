"use client";
// Core phone-app layout blocks: MobileApp, StatusStrip, AppBar, AppBody, BottomBar, Section, Toast, buttons, Segmented.
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { AirplaneIcon, BackIcon, WifiIcon } from "./icons";

export function MobileApp({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative flex size-full flex-col overflow-hidden bg-white text-slate-900 ${className}`}>
      {children}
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
  const inner = (
    <div className="flex w-full items-center justify-between text-xs font-medium">
      <span>{time}</span>
      <span className="flex items-center gap-2">
        {airplane ? (
          <span className="inline-flex items-center gap-1">
            <AirplaneIcon className="size-4" />
            <span>Letadlo</span>
          </span>
        ) : wifi ? (
          <span className="inline-flex items-center gap-1">
            <WifiIcon className="size-4" />
            <span className="max-w-28 truncate">{wifi}</span>
          </span>
        ) : (
          <span className="text-slate-500">Bez sítě</span>
        )}
        <span>{battery} %</span>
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
        className="flex min-h-11 shrink-0 items-center border-b border-slate-200 bg-slate-100 px-4 text-slate-800 active:bg-slate-200"
      >
        {inner}
      </button>
    );
  }
  return (
    <div data-help-id={helpId} className="flex h-7 shrink-0 items-center border-b border-slate-200 bg-slate-100 px-4 text-slate-800">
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
    <header data-help-id={helpId} className="flex min-h-14 shrink-0 items-center gap-2 border-b border-slate-200 bg-white px-2">
      {onBack && <IconButton label="Zpět" icon={<BackIcon />} onClick={onBack} />}
      <div className={`min-w-0 flex-1 ${onBack ? "" : "pl-2"}`}>
        <h2 className="truncate text-lg leading-tight font-semibold text-slate-900">{title}</h2>
        {subtitle && <p className="truncate text-sm text-slate-600">{subtitle}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-1">{actions}</div>}
    </header>
  );
}

export function AppBody({ children, padded = false }: { children: ReactNode; padded?: boolean }) {
  return (
    <div className={`min-h-0 flex-1 overflow-y-auto overscroll-contain ${padded ? "p-4" : ""}`}>
      {children}
    </div>
  );
}

export function BottomBar({ children }: { children: ReactNode }) {
  return <div className="shrink-0 border-t border-slate-200 bg-white px-4 py-2">{children}</div>;
}

export function Section({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section aria-label={title}>
      {title && (
        <h3 className="px-4 pt-4 pb-1 text-sm font-semibold tracking-wide text-slate-600 uppercase">
          {title}
        </h3>
      )}
      <div className="divide-y divide-slate-200 border-y border-slate-200 bg-white">{children}</div>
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
      className={`inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-4 text-base font-semibold transition-colors disabled:opacity-40 ${
        tone === "primary"
          ? "bg-sky-700 text-white hover:bg-sky-800 active:bg-sky-800"
          : "border border-slate-300 bg-white text-slate-900 active:bg-slate-100"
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
      className="inline-flex size-12 shrink-0 items-center justify-center rounded-full text-slate-700 active:bg-slate-100 disabled:opacity-40"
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
    <div role="tablist" className="mx-4 my-2 grid grid-flow-col gap-1 rounded-xl bg-slate-100 p-1">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.value)}
            className={`min-h-11 rounded-lg px-3 text-base font-medium transition-colors ${
              active ? "bg-white font-semibold text-slate-900 shadow-sm" : "text-slate-600"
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
    <div role="status" className="pointer-events-none absolute inset-x-4 bottom-16 z-40 flex justify-center">
      <div className="rounded-xl bg-slate-800 px-4 py-3 text-center text-base font-medium text-white shadow-lg">
        {text}
      </div>
    </div>
  );
}
