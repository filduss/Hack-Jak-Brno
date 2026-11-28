"use client";
import { useEffect, useState } from "react";
import { FilterIcon, SearchIcon } from "../../mock-mobile";
import { FileKindBadge, Screen, Window } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import {
  initialState,
  isKind,
  KIND_BADGE,
  KIND_ONE,
  KIND_PLURAL,
  score,
  visibleFiles,
  type Distractor,
  type Kind,
  type State,
} from "./score";
import { VARIANTS } from "./variants";

export default function Component({
  variant,
  report,
  complete,
  disabled,
}: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(initialState);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [query, setQuery] = useState(""); // typing is allowed; the list only changes through the filter

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const pick = (k: Kind) => {
    if (disabled || state.picked) return;
    setState({ picked: k });
    window.setTimeout(complete, 500); // let the list visibly filter first
  };
  // The search button and the window buttons end the try (the task is the filter).
  const pickDistractor = (d: Distractor) => {
    if (disabled || state.picked) return;
    setState({ picked: d });
    complete();
  };

  const chip = (active: boolean) =>
    `min-h-11 rounded-full border-2 px-5 text-base font-medium transition-colors ${
      active
        ? "border-sky-800 bg-sky-700 text-white"
        : "border-slate-500 bg-white text-slate-900 hover:bg-slate-100"
    }`;
  const files = visibleFiles(v, state);

  return (
    <Screen>
      <Window
        title="Sdílené soubory oddělení"
        x={60}
        y={30}
        width={840}
        height={500}
        onMinimize={() => pickDistractor("minimize")}
        onMaximize={() => pickDistractor("maximize")}
        onClose={() => pickDistractor("close")}
      >
        <div className="space-y-4 p-5">
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <input
                type="search"
                aria-label="Hledat soubor"
                placeholder="Hledat soubor…"
                value={query}
                disabled={disabled}
                onChange={(e) => setQuery(e.target.value)}
                className="h-12 w-full rounded-lg border border-slate-300 bg-white pr-14 pl-3.5 text-base shadow-2xs focus:border-sky-600 focus:outline-none"
              />
              <button
                type="button"
                aria-label="Hledat"
                disabled={disabled}
                onClick={() => pickDistractor("search")}
                className="absolute top-1/2 right-1 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-md text-slate-600 transition-colors hover:bg-slate-100"
              >
                <SearchIcon className="size-5" />
              </button>
            </div>
            <button
              type="button"
              aria-expanded={filtersOpen}
              aria-controls="a1l2-filters"
              disabled={disabled}
              onClick={() => setFiltersOpen((o) => !o)}
              className={`inline-flex h-12 items-center gap-2 rounded-lg border-2 px-4 text-base font-medium transition-colors ${
                filtersOpen
                  ? "border-sky-700 bg-sky-50 text-sky-900"
                  : "border-slate-400 bg-white text-slate-900 hover:bg-slate-100"
              }`}
            >
              <FilterIcon className="size-5" />
              Filtr
            </button>
          </div>
          {filtersOpen && (
            <div
              id="a1l2-filters"
              className="flex flex-wrap items-center gap-2"
              role="group"
              aria-label="Typ"
            >
              <span className="mr-1 text-base font-semibold">Typ:</span>
              <button
                type="button"
                aria-pressed={!isKind(state.picked)}
                disabled={disabled}
                className={chip(!isKind(state.picked))}
              >
                Vše
              </button>
              {v.options.map((k) => (
                <button
                  key={k}
                  type="button"
                  aria-pressed={state.picked === k}
                  disabled={disabled}
                  onClick={() => pick(k)}
                  className={chip(state.picked === k)}
                >
                  {KIND_PLURAL[k]}
                </button>
              ))}
            </div>
          )}
          <ul
            className="divide-y divide-slate-200 border-y border-slate-200"
            aria-label="Soubory"
          >
            {files.map((f) => (
              <li
                key={f.id}
                className="flex min-h-12 items-center gap-3 py-1.5"
              >
                <FileKindBadge kind={KIND_BADGE[f.kind]} />
                <span className="flex-1 text-base font-medium text-slate-900">
                  {f.name}
                </span>
                <span className="w-24 text-sm text-slate-700">
                  {KIND_ONE[f.kind]}
                </span>
                <span className="w-16 text-right text-sm text-slate-600">
                  {f.date}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Window>
    </Screen>
  );
}
