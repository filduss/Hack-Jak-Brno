"use client";
import { useEffect, useRef, useState } from "react";
import {
  AppBar,
  AppBody,
  CheckIcon,
  Chip,
  ListRow,
  MobileApp,
  OptionSheet,
  SearchField,
  type SheetOption,
} from "../../mock-mobile";
import { Highlight } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { useRetryUnlock } from "../_shared";
import { filterDocs, initialState, MIN_QUERY, score, type DocState, type DocType, type State } from "./score";
import { VARIANTS } from "./variants";

const STATES: SheetOption[] = [
  { value: "all", label: "Vše" },
  { value: "valid", label: "Platný", helpId: "opt-valid" },
  { value: "archive", label: "Archiv" },
  { value: "draft", label: "Koncept" },
];
const TYPES: SheetOption[] = [
  { value: "all", label: "Vše" },
  { value: "standard", label: "Standard", helpId: "opt-standard" },
  { value: "form", label: "Formulář" },
  { value: "presentation", label: "Prezentace" },
];
const SORTS: SheetOption[] = [
  { value: "relevance", label: "Relevance" },
  { value: "newest", label: "Nejnovější" },
];

const STATE_LABEL: Record<DocState | "all", string> = { all: "Vše", valid: "Platný", archive: "Archiv", draft: "Koncept" };
const TYPE_LABEL: Record<DocType | "all", string> = { all: "Vše", standard: "Standard", form: "Formulář", presentation: "Prezentace" };
const SORT_LABEL: Record<State["sort"], string> = { relevance: "Relevance", newest: "Nejnovější" };

export default function MobileComponent({ variant, report, complete, disabled, helpActive, attempt }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(initialState);
  const [sheet, setSheet] = useState<"state" | "type" | "sort" | null>(null);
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

  const previewDoc = v.docs.find((d) => d.id === preview);
  const filtersReady = !tooShort && state.stateFilter === "valid" && state.typeFilter === "standard";

  return (
    <MobileApp>
      {previewDoc ? (
        <>
          <AppBar title="Dokument" subtitle={`${TYPE_LABEL[previewDoc.type]} · ${STATE_LABEL[previewDoc.state]}`} onBack={() => !disabled && setPreview(null)} />
          <AppBody padded>
            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
              <h3 className="text-lg font-semibold text-slate-900">{previewDoc.title}</h3>
              <p className="text-sm text-slate-600">
                {previewDoc.author} · {previewDoc.date}
              </p>
              <p className="text-base leading-relaxed text-slate-800">
                Řízený dokument FN Brno. Postupujte podle aktuálně platného znění schváleného vedením nemocnice.
              </p>
            </div>
          </AppBody>
        </>
      ) : (
        <>
          <AppBar title="Dokumenty FN" subtitle="Intranetový vyhledávač" />
          <div className="shrink-0 space-y-2 border-b border-slate-200 bg-white px-4 py-3">
            <Highlight active={helpActive && tooShort} label="1. Hledat" badgeSide="right">
              <SearchField
                value={state.query}
                onChange={onQuery}
                onSubmit={() => commitQuery(state.query)}
                placeholder="Hledat dokument…"
                disabled={disabled}
                helpId="search"
              />
            </Highlight>
            <div className="flex gap-2 overflow-x-auto py-1">
              <Highlight active={helpActive && !tooShort && state.stateFilter !== "valid"} label="2. Platný">
                <Chip
                  label={`Stav: ${STATE_LABEL[state.stateFilter]}`}
                  selected={state.stateFilter !== "all"}
                  hasMenu
                  disabled={disabled}
                  onClick={() => setSheet("state")}
                />
              </Highlight>
              <Highlight active={helpActive && !tooShort && state.typeFilter !== "standard"} label="3. Standard">
                <Chip
                  label={`Typ: ${TYPE_LABEL[state.typeFilter]}`}
                  selected={state.typeFilter !== "all"}
                  hasMenu
                  disabled={disabled}
                  onClick={() => setSheet("type")}
                />
              </Highlight>
              <Chip
                label={`Řadit: ${SORT_LABEL[state.sort]}`}
                selected={state.sort !== "relevance"}
                hasMenu
                disabled={disabled}
                onClick={() => setSheet("sort")}
              />
            </div>
          </div>
          <AppBody>
            {tooShort ? (
              <p className="px-4 py-6 text-center text-base text-slate-600">Napište alespoň 3 znaky.</p>
            ) : results.length === 0 ? (
              <p className="px-4 py-6 text-center text-base text-slate-600">Nic nenalezeno.</p>
            ) : (
              <div className="divide-y divide-slate-200 bg-white">
                {results.map((d) => (
                  <Highlight key={d.id} active={helpActive && filtersReady && d.role === "correct"} label="4. Otevřít" badgeSide="right">
                    <ListRow
                      title={d.title}
                      subtitle={`${TYPE_LABEL[d.type]} · ${d.date} · ${d.author}`}
                      disabled={disabled}
                      onClick={() => open(d.id)}
                      trailing={
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                            d.state === "valid"
                              ? "bg-emerald-50 text-emerald-800"
                              : d.state === "draft"
                                ? "bg-amber-50 text-amber-800"
                                : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {d.state === "valid" && <CheckIcon className="size-3.5" />}
                          {STATE_LABEL[d.state]}
                        </span>
                      }
                    />
                  </Highlight>
                ))}
              </div>
            )}
          </AppBody>
        </>
      )}

      <OptionSheet
        open={sheet === "state"}
        title="Stav dokumentu"
        options={STATES}
        value={state.stateFilter}
        onPick={(val) => setFilter("state", val)}
        onClose={() => setSheet(null)}
      />
      <OptionSheet
        open={sheet === "type"}
        title="Typ dokumentu"
        options={TYPES}
        value={state.typeFilter}
        onPick={(val) => setFilter("type", val)}
        onClose={() => setSheet(null)}
      />
      <OptionSheet
        open={sheet === "sort"}
        title="Řadit podle"
        options={SORTS}
        value={state.sort}
        onPick={(val) => !disabled && setState((s) => ({ ...s, sort: val as State["sort"] }))}
        onClose={() => setSheet(null)}
      />
    </MobileApp>
  );
}
