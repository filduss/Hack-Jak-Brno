"use client";
import { useEffect, useRef, useState } from "react";
import { BrowserWindow, FileKindBadge, Highlight, Screen } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { useRetryUnlock } from "../_shared";
import { filterDocs, initialState, MIN_QUERY, score, type DocState, type DocType, type State } from "./score";
import { VARIANTS } from "./variants";

const BADGE: Record<DocState, string> = { valid: "Platný", archive: "Archiv", draft: "Koncept" };
const TYPES: [DocType | "all", string][] = [["all", "Vše"], ["standard", "Standard"], ["form", "Formulář"], ["presentation", "Prezentace"]];
const STATES: [DocState | "all", string][] = [["all", "Vše"], ["valid", "Platný"], ["archive", "Archiv"], ["draft", "Koncept"]];
const TYPE_LABEL: Record<DocType, string> = { standard: "Standard", form: "Formulář", presentation: "Prezentace" };

export default function Component({ variant, report, complete, disabled, helpActive, attempt }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(initialState);
  const [preview, setPreview] = useState<string | null>(null);
  const debounce = useRef<number | null>(null);

  useRetryUnlock(attempt, () => {
    setState((s) => ({ ...s, opened: null }));
    setPreview(null);
  });

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);
  useEffect(() => () => {
    if (debounce.current !== null) window.clearTimeout(debounce.current);
  }, []);

  const results = filterDocs(v, state);
  const tooShort = state.query.trim().length < MIN_QUERY;

  const commitQuery = (q: string) => {
    const t = q.trim();
    if (!t) return;
    setState((s) => (s.queries.includes(t) ? s : { ...s, queries: [...s.queries, t] }));
  };
  const onQuery = (q: string) => {
    if (disabled) return;
    setState((s) => ({ ...s, query: q }));
    if (debounce.current !== null) window.clearTimeout(debounce.current);
    debounce.current = window.setTimeout(() => commitQuery(q), 600);
  };
  const setFilter = (kind: "type" | "state", value: string) => {
    if (disabled) return;
    setState((s) => {
      const tag = `${kind}:${value}`;
      return {
        ...s,
        ...(kind === "type" ? { typeFilter: value as State["typeFilter"] } : { stateFilter: value as State["stateFilter"] }),
        filtersUsed: value === "all" || s.filtersUsed.includes(tag) ? s.filtersUsed : [...s.filtersUsed, tag],
      };
    });
  };
  const open = (id: string) => {
    if (disabled || state.opened) return;
    setState((s) => ({ ...s, opened: id }));
    setPreview(id);
    window.setTimeout(complete, 400);
  };

  const chip = (active: boolean) =>
    `min-h-11 rounded-full border-2 px-4 text-sm font-medium ${active ? "border-sky-800 bg-sky-700 text-white" : "border-slate-500 bg-white hover:bg-slate-100"}`;
  const previewDoc = v.docs.find((d) => d.id === preview);

  return (
    <Screen>
      <BrowserWindow tabs={[{ id: "t", title: "Intranet – Dokumenty" }]} activeTabId="t" url="https://intranet.fnbrno.cz/dokumenty">
        <div className="space-y-2 p-4">
          <h3 className="text-xl font-semibold">Intranet FN Brno – Dokumenty</h3>
          <Highlight active={helpActive && tooShort} label="1. Hledat">
            <input
              data-help-id="search"
              aria-label="Hledat dokument"
              placeholder="Hledat dokument…"
              value={state.query}
              disabled={disabled}
              onChange={(e) => onQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && commitQuery(state.query)}
              className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-base shadow-2xs transition-colors focus:border-sky-600 focus:outline-none"
            />
          </Highlight>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Typ">
            <span className="w-14 text-sm font-semibold">Typ:</span>
            {TYPES.map(([id, label]) => (
              <Highlight key={id} active={helpActive && id === "standard" && state.typeFilter !== "standard"} label="3. Standard">
                <button type="button" aria-pressed={state.typeFilter === id} data-help-id={id === "standard" ? "chip-standard" : undefined} onClick={() => setFilter("type", id)} className={chip(state.typeFilter === id)}>
                  {label}
                </button>
              </Highlight>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Stav">
            <span className="w-14 text-sm font-semibold">Stav:</span>
            {STATES.map(([id, label]) => (
              <Highlight key={id} active={helpActive && id === "valid" && state.stateFilter !== "valid"} label="2. Platný">
                <button type="button" aria-pressed={state.stateFilter === id} data-help-id={id === "valid" ? "chip-valid" : undefined} onClick={() => setFilter("state", id)} className={chip(state.stateFilter === id)}>
                  {label}
                </button>
              </Highlight>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Řadit">
            <span className="w-14 text-sm font-semibold">Řadit:</span>
            {(["relevance", "newest"] as const).map((id) => (
              <button key={id} type="button" aria-pressed={state.sort === id} onClick={() => !disabled && setState((s) => ({ ...s, sort: id }))} className={chip(state.sort === id)}>
                {id === "relevance" ? "Relevance" : "Nejnovější"}
              </button>
            ))}
          </div>
          <hr className="border-slate-300" />
          {tooShort ? (
            <p className="text-base text-slate-600">Napište alespoň 3 znaky.</p>
          ) : results.length === 0 ? (
            <p className="text-base text-slate-600">Nic nenalezeno.</p>
          ) : (
            <ul className="max-h-[230px] divide-y divide-slate-200 overflow-auto">
              {results.map((d) => (
                <li key={d.id} className="flex min-h-12 items-center gap-3 py-1">
                  <button type="button" disabled={disabled} onClick={() => open(d.id)} className="min-h-11 flex-1 text-left text-base font-medium text-sky-800 underline underline-offset-2">
                    {d.title}
                  </button>
                  <span className="text-sm whitespace-nowrap text-slate-700">
                    {TYPE_LABEL[d.type]} · <strong>{BADGE[d.state]}</strong> · {d.date} · {d.author}
                  </span>
                  <button type="button" disabled={disabled} onClick={() => open(d.id)} className="min-h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50">
                    Otevřít
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        {previewDoc && (
          <div className="os-pop-in absolute inset-0 z-20 flex items-center justify-center bg-white/95 text-2xl font-semibold text-slate-900">
            {previewDoc.title}
          </div>
        )}
      </BrowserWindow>
    </Screen>
  );
}
