"use client";
// Phone list rows, switches, selects, checkboxes, chips, and inputs (all targets ≥ 44 px).
import { useId, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { CheckIcon, ChevronDownIcon, ChevronRightIcon, CloseIcon, SearchIcon } from "./icons";
import { OptionSheet, type SheetOption } from "./sheets";

export function ListRow({
  title,
  subtitle,
  leading,
  trailing,
  onClick,
  selected,
  disabled,
  helpId,
  ariaLabel,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
  onClick?: () => void;
  selected?: boolean;
  disabled?: boolean;
  helpId?: string;
  ariaLabel?: string;
}) {
  const cls = `flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-left ${
    selected ? "bg-sky-50" : ""
  } ${onClick && !disabled ? "active:bg-slate-100" : ""} ${disabled ? "opacity-50" : ""}`;

  const content = (
    <>
      {leading && <span className="shrink-0">{leading}</span>}
      <span className="min-w-0 flex-1">
        <span className="block text-base leading-snug font-medium text-slate-900">{title}</span>
        {subtitle && <span className="block text-sm leading-snug text-slate-600">{subtitle}</span>}
      </span>
      {trailing && <span className="shrink-0 text-slate-500">{trailing}</span>}
    </>
  );

  if (onClick) {
    return (
      <button type="button" aria-label={ariaLabel} data-help-id={helpId} disabled={disabled} onClick={onClick} className={cls}>
        {content}
      </button>
    );
  }
  return (
    <div data-help-id={helpId} className={cls}>
      {content}
    </div>
  );
}

export function SwitchRow({
  label,
  description,
  checked,
  onChange,
  disabled,
  helpId,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
  helpId?: string;
}) {
  const id = useId();
  return (
    <label
      htmlFor={id}
      data-help-id={helpId}
      className={`flex min-h-14 cursor-pointer items-center justify-between gap-3 px-4 py-2.5 ${disabled ? "opacity-50" : "active:bg-slate-50"}`}
    >
      <span className="min-w-0 flex-1">
        <span className="block text-base font-medium text-slate-900">{label}</span>
        {description && <span className="block text-sm text-slate-600">{description}</span>}
      </span>
      <span className="flex shrink-0 items-center gap-2.5">
        <span className="text-sm text-slate-600">{checked ? "zapnuto" : "vypnuto"}</span>
        <input
          id={id}
          type="checkbox"
          role="switch"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
        />
        <span
          aria-hidden
          className={`relative h-7 w-12 rounded-full border-2 transition-colors peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-sky-700 ${
            checked ? "border-sky-700 bg-sky-700" : "border-slate-500 bg-slate-200"
          }`}
        >
          <span
            className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${
              checked ? "left-5.5" : "left-0.5"
            }`}
          />
        </span>
      </span>
    </label>
  );
}

export function SelectRow({
  label,
  value,
  options,
  onChange,
  disabled,
  helpId,
}: {
  label: string;
  value: string;
  options: SheetOption[];
  onChange: (v: string) => void;
  disabled?: boolean;
  helpId?: string;
}) {
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value)?.label ?? value;
  return (
    <>
      <ListRow
        title={label}
        subtitle={current}
        helpId={helpId}
        disabled={disabled}
        onClick={() => !disabled && setOpen(true)}
        trailing={<ChevronRightIcon className="size-5" />}
      />
      <OptionSheet open={open} title={label} options={options} value={value} onPick={onChange} onClose={() => setOpen(false)} />
    </>
  );
}

export function CheckRow({
  label,
  checked,
  onChange,
  description,
  disabled,
  helpId,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  description?: string;
  disabled?: boolean;
  helpId?: string;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      data-help-id={helpId}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-left active:bg-slate-50 ${disabled ? "opacity-50" : ""}`}
    >
      <span
        aria-hidden
        className={`flex size-6 shrink-0 items-center justify-center rounded-md border-2 ${
          checked ? "border-sky-700 bg-sky-700 text-white" : "border-slate-500 bg-white"
        }`}
      >
        {checked && <CheckIcon className="size-4" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-base font-medium text-slate-900">{label}</span>
        {description && <span className="block text-sm text-slate-600">{description}</span>}
      </span>
    </button>
  );
}

export function Chip({
  label,
  onRemove,
  selected,
  onClick,
  hasMenu,
  disabled,
  helpId,
}: {
  label: string;
  onRemove?: () => void;
  selected?: boolean;
  onClick?: () => void;
  hasMenu?: boolean;
  disabled?: boolean;
  helpId?: string;
}) {
  const pillCls = `relative inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-sm font-medium whitespace-nowrap ${
    selected ? "border-sky-800 bg-sky-700 text-white" : "border-slate-300 bg-slate-50 text-slate-900"
  }`;

  if (onRemove) {
    return (
      <span data-help-id={helpId} className={`${pillCls} pr-1`}>
        <span className="max-w-52 truncate">{label}</span>
        <button
          type="button"
          aria-label={`Odebrat ${label}`}
          disabled={disabled}
          onClick={onRemove}
          className="relative inline-flex size-8 items-center justify-center rounded-full before:absolute before:-inset-1.5 before:content-[''] active:bg-slate-200 disabled:opacity-40"
        >
          <CloseIcon className="size-4" />
        </button>
      </span>
    );
  }

  return (
    <button
      type="button"
      data-help-id={helpId}
      aria-pressed={selected}
      disabled={disabled}
      onClick={onClick}
      className={`${pillCls} before:absolute before:-inset-y-1.5 before:inset-x-0 before:content-[''] active:opacity-80 disabled:opacity-40`}
    >
      <span>{label}</span>
      {hasMenu && <ChevronDownIcon className="size-4" />}
    </button>
  );
}

export function MobileInput({
  label,
  helpId,
  className = "",
  onFocus,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label?: string; helpId?: string }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1" data-help-id={helpId}>
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-slate-700">
          {label}
        </label>
      )}
      <input
        id={id}
        onFocus={(e) => {
          const el = e.currentTarget;
          window.setTimeout(() => el.scrollIntoView({ block: "nearest" }), 300);
          onFocus?.(e);
        }}
        className={`min-h-12 w-full rounded-xl border border-slate-400 bg-white px-3 text-base text-slate-900 focus:border-sky-700 focus:outline-2 focus:outline-sky-700 ${className}`}
        {...props}
      />
    </div>
  );
}

export function SearchField({
  value,
  onChange,
  placeholder = "Hledat…",
  onSubmit,
  disabled,
  helpId,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  onSubmit?: () => void;
  disabled?: boolean;
  helpId?: string;
}) {
  return (
    <div className="relative flex items-center" data-help-id={helpId}>
      <span aria-hidden className="pointer-events-none absolute left-3 text-slate-500">
        <SearchIcon className="size-5" />
      </span>
      <MobileInput
        type="search"
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && onSubmit?.()}
        className="pl-10"
      />
    </div>
  );
}
