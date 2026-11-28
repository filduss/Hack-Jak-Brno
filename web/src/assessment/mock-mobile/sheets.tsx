"use client";
// Bottom sheets inside the mobile app area only (never document.body): BottomSheet, OptionSheet, ActionSheet.
import { useEffect, useRef, type ReactNode } from "react";

export function BottomSheet({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const first = boxRef.current?.querySelector<HTMLElement>("button, input, select, [tabindex]");
    (first ?? boxRef.current)?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      prev?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="absolute inset-0 z-30 flex flex-col justify-end">
      <div aria-hidden onClick={onClose} className="os-backdrop-in absolute inset-0 bg-slate-950/30 backdrop-blur-[2px]" />
      <div
        ref={boxRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title ?? "Nabídka"}
        className="os-sheet-in relative z-10 flex max-h-[75%] flex-col rounded-t-[24px] bg-white shadow-[0_-12px_40px_rgba(15,23,42,0.18)] outline-none"
      >
        <div aria-hidden className="mx-auto mt-2.5 mb-1 h-1 w-10 shrink-0 rounded-full bg-slate-300" />
        {title && (
          <div className="shrink-0 border-b border-slate-200/80 px-4 py-3">
            <h3 className="text-lg font-semibold tracking-tight text-slate-900">{title}</h3>
          </div>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
      </div>
    </div>
  );
}

export interface SheetOption {
  value: string;
  label: string;
  note?: string;
  badge?: string;
  helpId?: string;
}

export function OptionSheet({
  open,
  title,
  options,
  value,
  onPick,
  onClose,
}: {
  open: boolean;
  title: string;
  options: SheetOption[];
  value?: string;
  onPick: (v: string) => void;
  onClose: () => void;
}) {
  return (
    <BottomSheet open={open} title={title} onClose={onClose}>
      <ul role="radiogroup" aria-label={title} className="divide-y divide-slate-100">
        {options.map((o) => {
          const selected = o.value === value;
          return (
            <li key={o.value}>
              <button
                type="button"
                role="radio"
                aria-checked={selected}
                data-help-id={o.helpId}
                onClick={() => {
                  onPick(o.value);
                  onClose();
                }}
                className={`flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left transition-colors active:bg-slate-100 ${
                  selected ? "bg-sky-50/90 font-semibold text-sky-900" : "text-slate-900"
                }`}
              >
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 text-base">
                    <span>{o.label}</span>
                    {o.badge && (
                      <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-700">
                        {o.badge}
                      </span>
                    )}
                  </span>
                  {o.note && <span className="block text-sm font-normal text-slate-500">{o.note}</span>}
                </span>
                {selected && <span className="text-sm font-bold text-sky-700">✓</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </BottomSheet>
  );
}

export function ActionSheet({
  open,
  title,
  actions,
  onAction,
  onClose,
}: {
  open: boolean;
  title?: string;
  actions: { id: string; label: string; icon?: ReactNode; tone?: "default" | "danger"; helpId?: string }[];
  onAction: (id: string) => void;
  onClose: () => void;
}) {
  return (
    <BottomSheet open={open} title={title} onClose={onClose}>
      <div className="divide-y divide-slate-100">
        {actions.map((a) => (
          <button
            key={a.id}
            type="button"
            data-help-id={a.helpId}
            onClick={() => {
              onAction(a.id);
              onClose();
            }}
            className={`flex min-h-14 w-full items-center px-4 text-left text-base font-medium transition-colors active:bg-slate-100 ${
              a.tone === "danger" ? "text-red-700" : "text-slate-900"
            }`}
          >
            <span>{a.label}</span>
          </button>
        ))}
        <button
          type="button"
          onClick={onClose}
          className="flex min-h-14 w-full items-center justify-center border-t-4 border-slate-100 px-4 text-base font-semibold text-slate-600 transition-colors active:bg-slate-100"
        >
          Zrušit
        </button>
      </div>
    </BottomSheet>
  );
}
