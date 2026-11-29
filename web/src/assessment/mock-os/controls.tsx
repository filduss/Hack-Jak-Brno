"use client";
// Form controls of the fake PC: clean Windows-style controls with smooth motion.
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
    <div className="flex min-h-11 items-center justify-between gap-4 py-1" {...rest}>
      <div>
        <label htmlFor={id} className="text-base font-medium text-ink">
          {label}
        </label>
        {description && <p className="text-sm text-ink-muted">{description}</p>}
      </div>
      <label className="flex min-h-11 cursor-pointer items-center gap-2.5">
        <span className="w-16 text-right text-sm text-ink-muted">{checked ? "zapnuto" : "vypnuto"}</span>
        <input id={id} type="checkbox" role="switch" className="peer sr-only" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
        <span
          aria-hidden
          className={`relative h-6 w-11 rounded-full border transition-colors duration-200 peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent ${
            checked ? "border-accent bg-accent" : "border-line-strong bg-surface"
          } ${disabled ? "opacity-40" : ""}`}
        >
          <span
            className={`absolute top-1 size-3.5 rounded-full transition-transform duration-200 ease-out ${
              checked ? "translate-x-6 bg-white" : "translate-x-1 bg-ink-muted"
            }`}
          />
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
    <div className="flex min-h-11 items-center justify-between gap-4 py-1" {...rest}>
      {label ? (
        <label htmlFor={id} className="text-base font-medium text-ink">
          {label}
        </label>
      ) : (
        <span className="sr-only">Výběr</span>
      )}
      <select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 min-w-44 rounded-md border border-line-strong/60 border-b-line-strong bg-surface px-2.5 text-sm font-medium text-ink shadow-2xs transition-colors focus:border-accent focus:outline-none"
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
    // Label and value on top, the slider full width below: fits a narrow settings panel at any text size.
    <div className="py-1" {...rest}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-base font-medium text-ink">
          {label}
        </label>
        <span className="shrink-0 text-sm font-medium text-ink-muted tabular-nums">
          {value}
          {unit ?? ""}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        className="block h-11 w-full accent-accent"
      />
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
    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-base text-ink" {...rest}>
      <input type="checkbox" className="size-4.5 rounded border-line-strong accent-accent" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span>{label}</span>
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
        <label htmlFor={id} className="text-sm font-medium text-ink-muted">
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
        className={`h-11 rounded-md border border-line-strong/60 border-b-line-strong bg-surface px-3 text-base text-ink shadow-2xs transition-colors focus:border-accent focus:outline-none ${className}`}
      />
    </div>
  );
}

/** Styled vertical list with hairline row dividers. */
export function SettingsPanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="overflow-hidden rounded-md border border-line bg-surface shadow-2xs">
      <h3 className="border-b border-line bg-canvas px-4 py-2 text-xs font-semibold tracking-wide text-ink-muted uppercase">{title}</h3>
      <div className="divide-y divide-line px-4">{children}</div>
    </section>
  );
}

/** Crisp Windows-style action button with subtle tactile press. */
export function PcButton({
  children,
  primary,
  className = "",
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { primary?: boolean } & HelpProp) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-md border px-4 text-sm font-semibold transition-all duration-150 active:scale-[0.98] disabled:opacity-40 ${
        primary
          ? "border-accent-strong bg-accent text-white shadow-xs hover:bg-accent-strong"
          : "border-line-strong/60 border-b-line-strong bg-surface text-ink shadow-2xs hover:bg-canvas"
      } ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
