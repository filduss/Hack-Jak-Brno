"use client";
import { useEffect, useState } from "react";
import { Highlight, Screen, Window } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { initialState, score, toggle, type Field, type Part, type State } from "./score";
import { VARIANTS } from "./variants";

const ROW_LABEL: Record<Field, string> = {
  to: "Komu:",
  cc: "Kopie:",
  subject: "Předmět:",
  body: "Text:",
  attachment: "Přílohy:",
  security: "Zabezpečení:",
};
const ROWS: Field[] = ["to", "cc", "subject", "body", "attachment", "security"];

export default function Component({ variant, report, disabled, helpActive }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(initialState);

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const part = (p: Part, block = false) => {
    const marked = state.marked.includes(p.id);
        return (
      <Highlight key={p.id} active={helpActive && p.problem} label="zkontrolujte" className={block ? "block" : "inline-block"}>
        <button
          type="button"
          aria-pressed={marked}
          data-help-id={"part-" + p.id}
          disabled={disabled}
          onClick={() => !disabled && setState((s) => toggle(s, p.id))}
          className={`inline-flex min-h-10 items-center gap-2 rounded-lg border-2 px-2.5 py-1 text-left text-[15px] leading-snug transition-colors ${
            block ? "w-full" : ""
          } ${marked ? "border-red-700 bg-red-50" : "border-slate-300 bg-white hover:border-slate-500 hover:bg-slate-50"}`}
        >
          <span className="flex-1">
            {p.text}
            {p.external && <span className="ml-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-xs font-semibold text-amber-900">mimo FN</span>}
          </span>
          {marked && <span className="rounded-md bg-red-700 px-2 py-0.5 text-sm font-semibold whitespace-nowrap text-white">opravit</span>}
        </button>
      </Highlight>
    );
  };

  return (
    <Screen>
      <div className="absolute top-4 left-6 w-[908px] rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 shadow-sm">
        <p className="text-sm font-semibold text-amber-950">{v.colleague} · chat</p>
        <p className="text-[15px] text-amber-950">„{v.request}“</p>
      </div>
      <Window title={`Koncept – ${v.colleague}`} x={24} y={98} width={912} height={446}>
        <div className="h-full space-y-1.5 overflow-auto p-3">
          {ROWS.map((f) => {
            const ps = v.parts.filter((p) => p.field === f);
            if (ps.length === 0) return null;
            return (
              <div key={f} className="flex items-start gap-3 border-b border-slate-200 pb-1.5 last:border-0">
                <span className="w-28 shrink-0 pt-2 text-sm font-medium text-slate-600">{ROW_LABEL[f]}</span>
                <div className={`flex min-w-0 flex-1 gap-1.5 ${f === "body" ? "flex-col" : "flex-wrap"}`}>{ps.map((p) => part(p, f === "body"))}</div>
              </div>
            );
          })}
          <p className="pt-1 text-sm text-slate-600">Klikněte na části, které je potřeba opravit. Dalším kliknutím označení zrušíte.</p>
        </div>
      </Window>
    </Screen>
  );
}
