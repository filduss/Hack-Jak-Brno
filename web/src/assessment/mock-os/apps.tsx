"use client";
// Fake applications. An invented product look: never a real vendor's UI.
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
    <Window title={title} icon="🏥" onMinimize={onMinimize} onClose={onClose} titleExtra={titleExtra} menu={menu}>
      <div className={`flex h-full flex-col ${themeCls}`} style={{ fontSize: `${16 * fontScale}px` }}>
        <div className="flex items-center gap-3 bg-sky-800 px-3 py-1 text-white">
          <span className="rounded bg-white px-2 text-sm font-black text-sky-800">NIS</span>
          {patient && (
            <p className="text-sm">
              <strong>{patient.name}</strong> · nar. {patient.born} · {patient.id} · {patient.ward}
            </p>
          )}
        </div>
        {tabs && (
          <div role="tablist" className="flex gap-1 border-b border-slate-400 px-2 pt-1">
            {tabs.map((t) => (
              <span
                key={t}
                role="tab"
                aria-selected={t === activeTab}
                className={`rounded-t border border-b-0 border-slate-400 px-3 py-1 text-sm ${t === activeTab ? "font-bold underline" : "opacity-80"}`}
              >
                {t}
              </span>
            ))}
          </div>
        )}
        <div className="min-h-0 flex-1 overflow-auto p-3">{children}</div>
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
    <Window title="Prohlížeč" icon="🌐">
      <div className="flex h-full flex-col">
        <div role="tablist" className="flex gap-1 bg-slate-200 px-2 pt-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={t.id === activeTabId}
              onClick={() => onTabChange?.(t.id)}
              className={`min-h-9 rounded-t px-3 text-sm ${t.id === activeTabId ? "bg-white font-semibold" : "bg-slate-300"}`}
            >
              {t.title}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 border-b border-slate-300 bg-white p-1">
          <button type="button" data-help-id="reload" aria-label="Obnovit stránku" onClick={onReload} className="size-11 rounded text-xl hover:bg-slate-100">
            ⟳
          </button>
          <div className="h-9 flex-1 truncate rounded border border-slate-400 bg-slate-50 px-3 text-sm leading-9">{url}</div>
          {toolbarExtra}
        </div>
        <div className="min-h-0 flex-1 overflow-auto bg-white">{children}</div>
      </div>
    </Window>
  );
}

export function ErrorPage({ icon, title, detail, code }: { icon: string; title: string; detail: string; code?: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
      <span aria-hidden className="text-6xl">
        {icon}
      </span>
      <h3 className="text-2xl font-semibold">{title}</h3>
      <p className="max-w-md text-base text-slate-700">{detail}</p>
      {code && <p className="text-sm text-slate-500">{code}</p>}
    </div>
  );
}

/** 260×520 phone outline; position it with a wrapper. */
export function PhoneMock({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-[520px] w-[260px] flex-col overflow-hidden rounded-[32px] border-[6px] border-slate-800 bg-white shadow-xl">
      <div className="mx-auto mt-1 h-4 w-20 rounded-full bg-slate-800" aria-hidden />
      <div className="min-h-0 flex-1 overflow-auto p-3">{children}</div>
    </div>
  );
}
