"use client";
import { useEffect, useState } from "react";
import { AppBar, AppBody, MobileApp } from "../../mock-mobile";
import { Highlight } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { initialState, score, toggle, type Field, type State } from "./score";
import { VARIANTS } from "./variants";

const ROW_LABEL: Record<Field, string> = {
  to: "Komu",
  cc: "Kopie",
  subject: "Předmět",
  body: "Text",
  attachment: "Přílohy",
  security: "Zabezpečení",
};
const ROWS: Field[] = ["to", "cc", "subject", "body", "attachment", "security"];

export default function MobileComponent({ variant, report, disabled, helpActive }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(initialState);

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  return (
    <MobileApp>
      <AppBar title="Koncept e-mailu" subtitle={v.colleague} />
      <AppBody padded>
        <div className="mb-3 rounded-2xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-[15px] leading-snug text-amber-950">
          „{v.request}“
        </div>
        <div className="space-y-3">
          {ROWS.map((f) => {
            const ps = v.parts.filter((p) => p.field === f);
            if (ps.length === 0) return null;
            return (
              <section key={f} aria-label={ROW_LABEL[f]}>
                <h3 className="px-1 pb-1 text-xs font-semibold tracking-wider text-slate-500 uppercase">{ROW_LABEL[f]}</h3>
                <div className="space-y-2">
                  {ps.map((p) => {
                    const marked = state.marked.includes(p.id);
                    return (
                      <Highlight key={p.id} active={helpActive && p.problem} label="zkontrolujte" className="block">
                        <button
                          type="button"
                          aria-pressed={marked}
                          disabled={disabled}
                          onClick={() => !disabled && setState((s) => toggle(s, p.id))}
                          className={`flex min-h-12 w-full flex-col gap-1 rounded-xl border-2 px-3 py-2 text-left active:opacity-80 ${
                            marked ? "border-red-700 bg-red-50" : "border-slate-200 bg-white"
                          }`}
                        >
                          <span className="flex w-full items-start gap-2">
                            <span className="min-w-0 flex-1 text-base leading-snug break-words text-slate-900">
                              {p.text}
                            </span>
                            {marked && <span className="shrink-0 rounded-full bg-red-700 px-2.5 py-0.5 text-xs font-bold text-white">Opravit ✓</span>}
                          </span>
                          {p.external && <span className="rounded bg-amber-100 px-1.5 py-0.5 text-xs font-semibold text-amber-900">mimo FN</span>}
                        </button>
                      </Highlight>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </AppBody>
    </MobileApp>
  );
}
