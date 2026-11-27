"use client";
// Form controls of the fake PC. Native inputs underneath, so keyboard and screen readers work.
import { useId, type HTMLAttributes, type ReactNode } from "react";

type HelpProp = { "data-help-id"?: string };

export function Toggle({
  label,
  checked,
  onChange,
  disabled,
  description,
  ...rest
}: { label: string; checked: boolean; onChange(v: boolean): void; disabled?: boolean; description?: string } & HelpProp) {
  const id = useId();
  return (
    <div className="flex min-h-11 items-center justify-between gap-4" {...rest}>
      <div>
        <label htmlFor={id} className="text-base font-medium">
          {label}
        </label>
        {description && <p className="text-sm text-slate-600">{description}</p>}
      </div>
      <label className="flex min-h-11 cursor-pointer items-center gap-2">
        <span className="w-16 text-right text-sm text-slate-700">{checked ? "zapnuto" : "vypnuto"}</span>
        <input id={id} type="checkbox" role="switch" className="peer sr-only" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
        <span
          aria-hidden
          className={`relative h-6 w-11 rounded-full border-2 border-slate-700 transition-colors peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-sky-600 ${
            checked ? "bg-sky-700" : "bg-white"
          } ${disabled ? "opacity-40" : ""}`}
        >
          <span className={`absolute top-0.5 size-4 rounded-full transition-all ${checked ? "left-5 bg-white" : "left-0.5 bg-slate-700"}`} />
        </span>
      </label>
    </div>
  );
}

export function Select({
  label,
  value,
  options,
  onChange,
  disabled,
  ...rest
}: { label: string; value: string; options: { value: string; label: string }[]; onChange(v: string): void; disabled?: boolean } & HelpProp) {
  const id = useId();
  return (
    <div className="flex min-h-11 items-center justify-between gap-4" {...rest}>
      <label htmlFor={id} className="text-base font-medium">
        {label}
      </label>
      <select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 min-w-48 rounded border-2 border-slate-600 bg-white px-2 text-base"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function Slider({
  label,
  min,
  max,
  step,
  value,
  unit,
  onChange,
  disabled,
  ...rest
}: { label: string; min: number; max: number; step: number; value: number; unit?: string; onChange(v: number): void; disabled?: boolean } & HelpProp) {
  const id = useId();
  return (
    <div className="flex min-h-11 items-center justify-between gap-4" {...rest}>
      <label htmlFor={id} className="text-base font-medium">
        {label}
      </label>
      <div className="flex items-center gap-3">
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(Number(e.target.value))}
          className="h-11 w-48"
        />
        <span className="w-16 text-right text-base tabular-nums">
          {value}
          {unit ?? ""}
        </span>
      </div>
    </div>
  );
}

export function Checkbox({
  label,
  checked,
  onChange,
  disabled,
  ...rest
}: { label: string; checked: boolean; onChange(v: boolean): void; disabled?: boolean } & HelpProp) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-base" {...rest}>
      <input type="checkbox" className="size-5" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

export function TextInput({
  label,
  value,
  onChange,
  placeholder,
  onEnter,
  inputMode,
  autoFocus,
  className = "",
  disabled,
  ...rest
}: {
  label?: string;
  value: string;
  onChange(v: string): void;
  placeholder?: string;
  onEnter?(): void;
  inputMode?: HTMLAttributes<HTMLInputElement>["inputMode"];
  autoFocus?: boolean;
  className?: string;
  disabled?: boolean;
} & HelpProp) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1" {...rest}>
      {label && (
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
      )}
      <input
        id={id}
        type="text"
        value={value}
        disabled={disabled}
        placeholder={placeholder}
        inputMode={inputMode}
        autoFocus={autoFocus}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && onEnter?.()}
        className={`h-11 rounded border-2 border-slate-600 bg-white px-3 text-base ${className}`}
      />
    </div>
  );
}

/** Styled vertical list with row dividers. */
export function SettingsPanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="rounded border border-slate-300 bg-white">
      <h3 className="border-b border-slate-300 bg-slate-100 px-4 py-2 text-sm font-semibold">{title}</h3>
      <div className="divide-y divide-slate-200 px-4">{children}</div>
    </section>
  );
}

/** Plain action button used inside the fake PC. */
export function PcButton({
  children,
  primary,
  className = "",
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { primary?: boolean } & HelpProp) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded border-2 px-4 text-base font-medium disabled:opacity-40 ${
        primary ? "border-sky-800 bg-sky-700 text-white hover:bg-sky-800" : "border-slate-500 bg-white text-slate-900 hover:bg-slate-100"
      } ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
