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
            { value: "ai", label: "✦ Shrnutí od AI" },
            { value: "labs", label: "Výsledky" },
          ]}
        />
      </div>

      <AppBody padded={tab === "ai"}>
        {tab === "ai" ? (
          <div className="space-y-3">
            <div className="rounded-2xl border-2 border-violet-300 bg-violet-50 px-3.5 py-2.5">
              <p className="flex items-center gap-2 font-semibold text-violet-950">
                <span aria-hidden className="text-violet-700">✦</span> Asistent AI
                <span className="ml-auto rounded-md bg-violet-700 px-2 py-0.5 text-xs font-bold tracking-wider text-white">AI</span>
              </p>
              <p className="mt-1 text-sm leading-snug text-violet-950">
                Tento text napsala <strong>umělá inteligence (AI)</strong>, ne člověk. Může obsahovat nepravdy.
              </p>
            </div>
            <div className="ml-auto w-fit rounded-2xl rounded-br-sm bg-slate-700 px-3 py-1.5 text-sm text-white">
              Shrň laboratorní výsledky tohoto pacienta.
            </div>
            <div className="space-y-2 rounded-2xl rounded-bl-sm border border-violet-200 bg-white p-2">
              {v.sentences.map((s) => {
                const marked = state.marked.includes(s.id);
                return (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={marked}
                    disabled={disabled}
                    onClick={() => toggle(s.id)}
                    className={`flex min-h-14 w-full flex-col gap-1 rounded-xl border-2 p-3 text-left active:opacity-80 ${
                      marked ? "border-red-700 bg-red-50" : "border-slate-200 bg-white"
                    }`}
                  >
                    {marked && (
                      <span className="self-end rounded-full bg-red-700 px-2.5 py-0.5 text-xs font-bold text-white">Nesouhlasí ✓</span>
                    )}
                    <span className="text-base leading-snug text-slate-900">{s.text}</span>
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
