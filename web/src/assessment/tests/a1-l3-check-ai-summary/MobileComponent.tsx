"use client";
import { useEffect, useState } from "react";
import { AppBar, AppBody, ListRow, MobileApp, Segmented } from "../../mock-mobile";
import { Highlight } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { initialState, score, type State } from "./score";
import { VARIANTS } from "./variants";

export default function MobileComponent({ variant, report, disabled, helpActive }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(initialState);
  const [tab, setTab] = useState<"ai" | "labs">("ai");

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const toggle = (id: string) => {
    if (disabled) return;
    setState((s) => ({
      marked: s.marked.includes(id) ? s.marked.filter((m) => m !== id) : [...s.marked, id],
    }));
  };

  const wrongRows = new Set(v.sentences.filter((s) => s.wrong).map((s) => s.rowId));

  return (
    <MobileApp>
      <AppBar title={v.patient.name} subtitle={`NIS · ${v.patient.id} · ${v.patient.ward}`} />
      <div className="shrink-0 border-b border-slate-200 bg-white px-4 py-2.5">
        <Segmented
          value={tab}
          onChange={(next) => setTab(next as "ai" | "labs")}
          options={[
            { value: "ai", label: "Shrnutí AI" },
            { value: "labs", label: "Výsledky" },
          ]}
        />
      </div>

      <AppBody padded={tab === "ai"}>
        {tab === "ai" ? (
          <div className="space-y-3">
            <p className="text-sm text-slate-600">🤖 Napsal asistent AI · může obsahovat chyby</p>
            <div className="space-y-2.5">
              {v.sentences.map((s, i) => {
                const marked = state.marked.includes(s.id);
                return (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={marked}
                    disabled={disabled}
                    onClick={() => toggle(s.id)}
                    className={`flex min-h-14 w-full flex-col gap-1.5 rounded-2xl border-2 p-3.5 text-left active:opacity-80 ${
                      marked ? "border-red-700 bg-red-50" : "border-slate-300 bg-white"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-500">Věta {i + 1}</span>
                      {marked && (
                        <span className="rounded-full bg-red-700 px-2.5 py-0.5 text-xs font-bold text-white">
                          Nesouhlasí ✓
                        </span>
                      )}
                    </div>
                    <p className="text-base leading-snug text-slate-900">{s.text}</p>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="divide-y divide-slate-200 bg-white">
            {v.rows.map((r) => (
              <Highlight key={r.id} active={helpActive && wrongRows.has(r.id)} label="Zkontrolujte" badgeSide="right">
                <ListRow
                  title={r.test}
                  subtitle={`Norma: ${r.range}`}
                  trailing={
                    <span className="text-right font-semibold text-slate-900">
                      {r.value} {r.unit} {r.flag}
                    </span>
                  }
                />
              </Highlight>
            ))}
          </div>
        )}
      </AppBody>
    </MobileApp>
  );
}
