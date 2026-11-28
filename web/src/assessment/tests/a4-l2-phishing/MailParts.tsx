"use client";
import type { ReactNode } from "react";
import { Highlight } from "../../mock-os";
import type { Part, VariantData } from "./score";

// One e-mail where every part is a plain button: the person clicks the one that gives the scam away,
// or the "E-mail je v pořádku" button below it. The picked part gets a neutral outline (never green/red).
export function MailParts({
  v,
  picked,
  onPick,
  disabled,
  helpActive,
}: {
  v: VariantData;
  picked: Part | null;
  onPick(p: Part): void;
  disabled: boolean;
  helpActive: boolean;
}) {
  const part = (p: Part, children: ReactNode, extra = "", key?: number) => (
    <button
      key={key}
      type="button"
      disabled={disabled}
      aria-pressed={picked === p}
      onClick={() => onPick(p)}
      className={`-mx-2 block min-h-11 w-[calc(100%+1rem)] rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-sky-700 ${
        picked === p ? "bg-sky-50 ring-2 ring-sky-700" : ""
      } ${extra}`}
    >
      {children}
    </button>
  );

  return (
    <article className="space-y-1 text-base text-slate-900">
      {part("subject", <span className="text-xl font-semibold">{v.subject}</span>)}
      <Highlight active={helpActive && !picked && v.kind === "scam"} label="Sem">
        {part(
          "sender",
          <span className="block">
            <span className="font-semibold">{v.fromName}</span>
            <span className="block font-mono text-[15px] break-all text-slate-800">{v.fromAddress}</span>
          </span>,
        )}
      </Highlight>
      {part("date", <span className="text-sm text-slate-600">{v.date}</span>)}
      <div className="space-y-1 border-t border-slate-200 pt-3">
        {v.paragraphs.map((t, i) => (
          <div key={i}>
            {part("body", t)}
            {v.link.after === i &&
              part("link", <span className="font-medium break-all text-sky-800 underline underline-offset-2">{v.link.url}</span>)}
          </div>
        ))}
        {part("signature", <span className="text-slate-700">{v.signature}</span>)}
      </div>
      <div className="mt-3 border-t border-slate-200 pt-4">
        <Highlight active={helpActive && !picked && v.kind === "legit"} label="Sem">
          <button
            type="button"
            disabled={disabled}
            aria-pressed={picked === "ok"}
            onClick={() => onPick("ok")}
            className={`min-h-14 w-full rounded-xl border-2 px-5 text-lg font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 ${
              picked === "ok" ? "border-sky-700 bg-sky-50 text-sky-900" : "border-slate-400 bg-white text-slate-900 hover:bg-slate-100"
            }`}
          >
            E-mail je v pořádku
          </button>
        </Highlight>
      </div>
    </article>
  );
}
