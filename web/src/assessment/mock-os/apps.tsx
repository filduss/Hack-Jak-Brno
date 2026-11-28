"use client";
// Fake applications. An invented modern clinical/browser look: never a real vendor's UI, no emojis.
import type { ReactNode } from "react";
import { Window } from "./layout";

export function NisWindow({
  title = "NIS – Nemocniční informační systém",
  patient,
  tabs,
  activeTab,
  fontScale = 1,
  theme = "light",
  highContrast = false,
  menu,
  titleExtra,
  onMinimize,
  onClose,
  children,
}: {
  title?: string;
  patient?: { name: string; born: string; id: string; ward: string };
  tabs?: string[];
  activeTab?: string;
  fontScale?: number;
  theme?: "light" | "dark" | "night";
  highContrast?: boolean;
  menu?: ReactNode;
  titleExtra?: ReactNode;
  onMinimize?(): void;
  onClose?(): void;
  children: ReactNode;
}) {
  const themeCls =
    highContrast
      ? "bg-black text-yellow-300"
      : theme === "dark"
        ? "bg-slate-900 text-slate-100"
        : theme === "night"
          ? "bg-amber-50 text-amber-950"
          : "bg-white text-slate-900";
  return (
    <Window title={title} onMinimize={onMinimize} onClose={onClose} titleExtra={titleExtra} menu={menu}>
      <div className={`flex h-full flex-col ${themeCls}`} style={{ fontSize: `${16 * fontScale}px` }}>
        <div className="flex items-center gap-3 bg-slate-900 px-4 py-1.5 text-white">
          <span className="rounded-md bg-sky-500 px-2 py-0.5 text-xs font-bold tracking-wider text-white">NIS</span>
          {patient && (
            <p className="truncate text-sm text-slate-200">
              <strong className="font-semibold text-white">{patient.name}</strong> · nar. {patient.born} · {patient.id} · {patient.ward}
            </p>
          )}
        </div>
        {tabs && (
          <div role="tablist" className="flex gap-1 border-b border-slate-200/80 bg-slate-50/70 px-3 pt-1.5">
            {tabs.map((t) => (
              <span
                key={t}
                role="tab"
                aria-selected={t === activeTab}
                className={`rounded-t-lg px-3.5 py-1.5 text-sm transition-colors ${
                  t === activeTab ? "border border-b-0 border-slate-200 bg-white font-semibold text-slate-900" : "opacity-75"
                }`}
              >
                {t}
              </span>
            ))}
          </div>
        )}
        <div className="min-h-0 flex-1 overflow-auto p-3.5">{children}</div>
      </div>
    </Window>
  );
}

export function BrowserWindow({
  tabs,
  activeTabId,
  onTabChange,
  url,
  onReload,
  toolbarExtra,
  children,
}: {
  tabs: { id: string; title: string }[];
  activeTabId: string;
  onTabChange?(id: string): void;
  url: string;
  onReload?(): void;
  toolbarExtra?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Window title="Prohlížeč">
      <div className="flex h-full flex-col">
        <div role="tablist" className="flex gap-1 border-b border-slate-200/80 bg-slate-100/90 px-2.5 pt-1.5">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={t.id === activeTabId}
              onClick={() => onTabChange?.(t.id)}
              className={`min-h-9 rounded-t-lg px-3.5 text-sm transition-colors ${
                t.id === activeTabId ? "bg-white font-semibold text-slate-900 shadow-2xs" : "text-slate-600 hover:bg-white/60"
              }`}
            >
              {t.title}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 border-b border-slate-200 bg-white px-2.5 py-1.5">
          <button
            type="button"
            data-help-id="reload"
            aria-label="Obnovit stránku"
            onClick={onReload}
            className="min-h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 active:scale-[0.98]"
          >
            Obnovit
          </button>
          <div className="flex h-9 flex-1 items-center truncate rounded-full border border-slate-200 bg-slate-100/90 px-4 text-sm text-slate-700">
            {url}
          </div>
          {toolbarExtra}
        </div>
        <div className="min-h-0 flex-1 overflow-auto bg-white">{children}</div>
      </div>
    </Window>
  );
}

export function ErrorPage({ title, detail, code }: { icon?: string; title: string; detail: string; code?: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
      {code && (
        <span className="rounded-full border border-slate-300 bg-slate-100 px-3 py-1 font-mono text-xs font-semibold text-slate-600">
          {code}
        </span>
      )}
      <h3 className="text-2xl font-semibold text-slate-900">{title}</h3>
      <p className="max-w-md text-base text-slate-600">{detail}</p>
    </div>
  );
}

/** 260×520 modern smartphone outline; position it with a wrapper. */
export function PhoneMock({ children }: { children: ReactNode }) {
  return (
    <div className="os-window-in flex h-[520px] w-[264px] flex-col overflow-hidden rounded-[36px] border-[7px] border-slate-900 bg-[#f2f4f7] shadow-[0_20px_50px_rgba(15,23,42,0.25)]">
      <div className="flex shrink-0 justify-center pt-2 pb-1" aria-hidden>
        <div className="h-3.5 w-20 rounded-full bg-slate-900" />
      </div>
      <div className="min-h-0 flex-1 overflow-auto p-3">{children}</div>
      <div className="flex h-4 shrink-0 items-center justify-center" aria-hidden>
        <div className="h-1 w-20 rounded-full bg-slate-900/20" />
      </div>
    </div>
  );
}
