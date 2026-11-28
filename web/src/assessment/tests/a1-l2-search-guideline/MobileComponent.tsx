"use client";
// Phone version: a "Soubory" app like the one on a real phone. Search field with a search button
// (the button is a distractor), a "Filtr" button that opens the "Typ" chip row, the file list in a
// card, and a bottom tab bar. Same state and score.ts as desktop.
import { useEffect, useRef, useState } from "react";
import {
  AppBar,
  AppBody,
  Chip,
  ClockIcon,
  FileRowMobile,
  FilterIcon,
  FolderIcon,
  MobileApp,
  MobileInput,
  SearchIcon,
  Section,
  Toast,
  UserIcon,
} from "../../mock-mobile";
import type { TestComponentProps } from "../../test-types";
import {
  initialState,
  isKind,
  KIND_BADGE,
  KIND_ONE,
  KIND_PLURAL,
  score,
  visibleFiles,
  type Kind,
  type State,
} from "./score";
import { VARIANTS } from "./variants";

const TABS = [
  { id: "recent", label: "Nedávné", Icon: ClockIcon },
  { id: "shared", label: "Sdílené", Icon: UserIcon },
  { id: "browse", label: "Procházet", Icon: FolderIcon },
] as const;

export default function MobileComponent({
  variant,
  report,
  complete,
  disabled,
}: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(initialState);
  const [toast, setToast] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [query, setQuery] = useState(""); // typing is allowed; the list only changes through the filter
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);
  useEffect(
    () => () => {
      if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    },
    [],
  );

  const pick = (k: Kind) => {
    if (disabled || state.picked) return;
    setState({ picked: k });
    window.setTimeout(complete, 500); // let the list visibly filter first
  };
  // The search button ends the try (the task is the filter); tapping the field and typing is fine.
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
        <div className="flex items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <MobileInput
              type="search"
              aria-label="Hledat soubor"
              placeholder="Hledat soubor…"
              value={query}
              disabled={disabled}
              onChange={(e) => setQuery(e.target.value)}
              className="rounded-full bg-slate-100 pr-12 pl-4"
            />
            <button
              type="button"
              aria-label="Hledat"
              disabled={disabled}
              onClick={pickSearch}
              className="absolute top-1/2 right-0.5 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full text-slate-600 active:bg-slate-200"
            >
              <SearchIcon className="size-5" />
            </button>
          </div>
          <button
            type="button"
            aria-expanded={filtersOpen}
            aria-controls="a1l2-filters-m"
            disabled={disabled}
            onClick={() => setFiltersOpen((o) => !o)}
            className={`inline-flex min-h-12 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-base font-medium transition-colors active:scale-[0.97] ${
              filtersOpen
                ? "border-sky-600 bg-sky-50 text-sky-800"
                : "border-slate-300 bg-white text-slate-800"
            }`}
          >
            <FilterIcon className="size-5" />
            Filtr
          </button>
        </div>
        {filtersOpen && (
          <div
            id="a1l2-filters-m"
            className="flex items-center gap-2"
            role="group"
            aria-label="Typ"
          >
            <span className="text-base font-semibold">Typ:</span>
            <Chip
              label="Vše"
              selected={!isKind(state.picked)}
              disabled={disabled}
            />
            {v.options.map((k) => (
              <Chip
                key={k}
                label={KIND_PLURAL[k]}
                selected={state.picked === k}
                disabled={disabled}
                onClick={() => pick(k)}
              />
            ))}
          </div>
        )}
      </div>
      <AppBody>
        <Section title={`Soubory (${files.length})`}>
          {files.map((f) => (
            <FileRowMobile
              key={f.id}
              name={f.name}
              kind={KIND_BADGE[f.kind]}
              meta={`${KIND_ONE[f.kind]} · ${f.date}`}
            />
          ))}
        </Section>
      </AppBody>
      <nav
        aria-label="Části aplikace"
        className="grid shrink-0 grid-cols-3 border-t border-slate-200/80 bg-white/92"
      >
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
