"use client";
// Phone version: a "Soubory" app like the one on a real phone. Search field (distractor), a "Typ" chip
// row, the file list in a card, and a bottom tab bar. Same state and score.ts as desktop.
import { useEffect, useRef, useState } from "react";
import { AppBar, AppBody, Chip, ClockIcon, FileRowMobile, FolderIcon, MobileApp, SearchField, Section, Toast, UserIcon } from "../../mock-mobile";
import { Highlight } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { initialState, KIND_BADGE, KIND_ONE, KIND_PLURAL, score, visibleFiles, type Kind, type State } from "./score";
import { VARIANTS } from "./variants";

const TABS = [
  { id: "recent", label: "Nedávné", Icon: ClockIcon },
  { id: "shared", label: "Sdílené", Icon: UserIcon },
  { id: "browse", label: "Procházet", Icon: FolderIcon },
] as const;

export default function MobileComponent({ variant, report, complete, disabled, helpActive }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(initialState);
  const [toast, setToast] = useState("");
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);
  useEffect(() => () => {
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
  }, []);

  const pick = (k: Kind) => {
    if (disabled || state.picked) return;
    setState({ picked: k });
    window.setTimeout(complete, 500); // let the list visibly filter first
  };
  // A tap or typing counts; moving past the field with a keyboard does not.
  const pickSearch = () => {
    if (disabled || state.picked) return;
    setState({ picked: "search" });
    complete();
  };
  const notNeeded = () => {
    if (disabled) return;
    setToast("To teď není potřeba");
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 1500);
  };

  const files = visibleFiles(v, state);

  return (
    <MobileApp>
      <AppBar title="Soubory" subtitle="Sdílené soubory oddělení" />
      <div className="shrink-0 space-y-2.5 border-b border-slate-200 bg-white px-4 pt-3 pb-3">
        <div onClick={pickSearch}>
          <SearchField value="" onChange={pickSearch} placeholder="Hledat soubor…" disabled={disabled} icon />
        </div>
        <div className="flex items-center gap-2" role="group" aria-label="Typ">
          <span className="text-base font-semibold">Typ:</span>
          <Chip label="Vše" selected={state.picked === null || state.picked === "search"} disabled={disabled} />
          {v.options.map((k) => (
            <Highlight key={k} active={helpActive && !state.picked && k === v.target} label="Sem" badgeSide="right">
              <Chip
                label={KIND_PLURAL[k]}
                selected={state.picked === k}
                disabled={disabled}
                helpId={k === v.target ? "chip-target" : undefined}
                onClick={() => pick(k)}
              />
            </Highlight>
          ))}
        </div>
      </div>
      <AppBody>
        <Section title={`Soubory (${files.length})`}>
          {files.map((f) => (
            <FileRowMobile key={f.id} name={f.name} kind={KIND_BADGE[f.kind]} meta={`${KIND_ONE[f.kind]} · ${f.date}`} />
          ))}
        </Section>
      </AppBody>
      <nav aria-label="Části aplikace" className="grid shrink-0 grid-cols-3 border-t border-slate-200/80 bg-white/92">
        {TABS.map(({ id, label, Icon }) => {
          const active = id === "shared";
          return (
            <button
              key={id}
              type="button"
              aria-current={active ? "page" : undefined}
              disabled={disabled}
              onClick={active ? undefined : notNeeded}
              className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-medium ${active ? "text-sky-700" : "text-slate-600"}`}
            >
              <Icon className="size-6" />
              {label}
            </button>
          );
        })}
      </nav>
      <Toast show={!!toast} text={toast} />
    </MobileApp>
  );
}
