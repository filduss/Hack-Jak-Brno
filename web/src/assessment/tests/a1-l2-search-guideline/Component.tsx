"use client";
import { useEffect, useState } from "react";
import { SearchIcon } from "../../mock-mobile";
import { FileKindBadge, Highlight, Screen, Window } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import {
  initialState,
  KIND_BADGE,
  KIND_ONE,
  KIND_PLURAL,
  score,
  visibleFiles,
  type Kind,
  type State,
} from "./score";
import { VARIANTS } from "./variants";

export default function Component({
  variant,
  report,
  complete,
  disabled,
  helpActive,
}: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(initialState);

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const pick = (k: Kind) => {
    if (disabled || state.picked) return;
    setState({ picked: k });
    window.setTimeout(complete, 500); // let the list visibly filter first
  };
  // Pointer click or typing counts; tabbing past the field with the keyboard does not.
  const pickSearch = () => {
    if (disabled || state.picked) return;
    setState({ picked: "search" });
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
      >
        <div className="space-y-4 p-5">
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              aria-label="Hledat soubor"
              placeholder="Hledat soubor…"
              value=""
              disabled={disabled}
              onClick={pickSearch}
              onChange={pickSearch}
              className="h-11 w-full rounded-lg border border-slate-300 bg-white pr-3.5 pl-11 text-base shadow-2xs focus:border-sky-600 focus:outline-none"
            />
          </div>
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Typ"
          >
            <span className="mr-1 text-base font-semibold">Typ:</span>
            <button
              type="button"
              aria-pressed={state.picked === null}
              disabled={disabled}
              className={chip(state.picked === null)}
            >
              Vše
            </button>
            {v.options.map((k) => (
              <Highlight
                key={k}
                active={helpActive && !state.picked && k === v.target}
                label="Sem"
              >
                <button
                  type="button"
                  aria-pressed={state.picked === k}
                  disabled={disabled}
                  data-help-id={k === v.target ? "chip-target" : undefined}
                  onClick={() => pick(k)}
                  className={chip(state.picked === k)}
                >
                  {KIND_PLURAL[k]}
                </button>
              </Highlight>
            ))}
          </div>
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
