"use client";
// Radio group with large rows, shared by the desktop dialog and the phone share screen.
// Native radios: arrow keys move between options, the dot and bold text show the choice (not colour alone).
import { useId } from "react";

export interface Choice {
  value: string;
  label: string;
  note?: string;
}

export function ChoiceGroup({
  legend,
  value,
  options,
  onChange,
  disabled,
}: {
  legend: string;
  value: string;
  options: Choice[];
  onChange(v: string): void;
  disabled?: boolean;
}) {
  const name = useId();
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1.5 text-base font-semibold text-slate-900">
        {legend}
      </legend>
      <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-300 bg-white">
        {options.map((o) => {
          const checked = o.value === value;
          return (
            <label
              key={o.value}
              className={`flex min-h-14 cursor-pointer items-center gap-3 px-3.5 py-2.5 transition-colors ${checked ? "bg-sky-50" : "hover:bg-slate-50"} ${
                disabled ? "cursor-default opacity-60" : ""
              }`}
            >
              <input
                type="radio"
                name={name}
                value={o.value}
                checked={checked}
                disabled={disabled}
                onChange={() => onChange(o.value)}
                className="size-5 shrink-0 accent-sky-700"
              />
              <span className="min-w-0">
                <span
                  className={`block text-base text-slate-900 ${checked ? "font-semibold" : "font-medium"}`}
                >
                  {o.label}
                </span>
                {o.note && (
                  <span className="block text-sm text-slate-600">{o.note}</span>
                )}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export const ACCESS_OPTIONS: Choice[] = [
  {
    value: "invited",
    label: "Jen pozvaní lidé",
    note: "Dokument otevře jen ten, koho pozvete.",
  },
  {
    value: "anyone",
    label: "Kdokoli s odkazem",
    note: "Dokument otevře každý, kdo dostane odkaz.",
  },
];

export const PERM_OPTIONS: Choice[] = [
  { value: "view", label: "Může číst" },
  { value: "edit", label: "Může číst a upravovat" },
];
