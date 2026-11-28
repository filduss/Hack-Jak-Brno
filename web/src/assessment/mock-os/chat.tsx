"use client";
import type { ReactNode } from "react";
import { AttachmentChip } from "./mail";
import { PcButton } from "./controls";

export function ChatLayout({
  conversations,
  activeId,
  onSelect,
  children,
}: {
  conversations: { id: string; name: string; last?: string }[];
  activeId: string;
  onSelect?(id: string): void;
  children: ReactNode;
}) {
  return (
    <div className="flex h-full bg-white">
      <ul aria-label="Konverzace" className="w-56 shrink-0 space-y-1 border-r border-slate-200 bg-slate-50/80 p-2">
        {conversations.map((c) => (
          <li key={c.id}>
            <button
              type="button"
              aria-current={c.id === activeId}
              onClick={() => onSelect?.(c.id)}
              className={`flex min-h-12 w-full flex-col justify-center rounded-xl px-3 text-left transition-colors ${
                c.id === activeId ? "bg-sky-600 font-semibold text-white shadow-xs" : "text-slate-800 hover:bg-slate-200/70"
              }`}
            >
              <span className="truncate text-sm">{c.name}</span>
              {c.last && <span className={`truncate text-xs ${c.id === activeId ? "text-sky-100" : "text-slate-500"}`}>{c.last}</span>}
            </button>
          </li>
        ))}
      </ul>
      <div className="flex min-w-0 flex-1 flex-col">{children}</div>
    </div>
  );
}

export function ChatMessage({ from, time, text, attachment, mine }: { from: string; time: string; text?: string; attachment?: string; mine?: boolean }) {
  return (
    <div className={`os-pop-in mb-3 flex ${mine ? "justify-end" : ""}`}>
      <div
        className={`max-w-[75%] rounded-2xl px-3.5 py-2.5 shadow-2xs ${
          mine ? "bg-sky-600 text-white" : "border border-slate-200/80 bg-slate-100 text-slate-900"
        }`}
      >
        <p className={`text-[13px] ${mine ? "text-sky-100" : "text-slate-500"}`}>
          {from} · {time}
        </p>
        {text && <p className="mt-0.5 text-base">{text}</p>}
        {attachment && (
          <p className={`mt-1 inline-block rounded-lg px-2 py-0.5 text-sm font-medium ${mine ? "bg-white/15 text-white" : "bg-white text-slate-800"}`}>
            Příloha: {attachment}
          </p>
        )}
      </div>
    </div>
  );
}

export function Composer({
  value,
  onChange,
  attachments,
  onAttachClick,
  onRemoveAttachment,
  onSend,
  sendDisabled,
  attachHelpId,
  sendHelpId,
  disabled,
}: {
  value: string;
  onChange(v: string): void;
  attachments: { id: string; name: string }[];
  onAttachClick(): void;
  onRemoveAttachment(id: string): void;
  onSend(): void;
  sendDisabled?: boolean;
  attachHelpId?: string;
  sendHelpId?: string;
  disabled?: boolean;
}) {
  return (
    <div className="border-t border-slate-200 bg-slate-50/70 p-2.5">
      {attachments.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-2">
          {attachments.map((a) => (
            <AttachmentChip key={a.id} name={a.name} onRemove={disabled ? undefined : () => onRemoveAttachment(a.id)} />
          ))}
        </div>
      )}
      <div className="flex items-center gap-2">
        <PcButton
          aria-label="Přiložit soubor"
          data-help-id={attachHelpId}
          disabled={disabled}
          onClick={onAttachClick}
        >
          Přiložit
        </PcButton>
        <input
          aria-label="Napište zprávu"
          placeholder="Napište zprávu…"
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !sendDisabled && onSend()}
          className="h-11 flex-1 rounded-full border border-slate-300 bg-white px-4 text-base text-slate-900 shadow-2xs transition-colors focus:border-sky-600 focus:outline-none"
        />
        <PcButton primary data-help-id={sendHelpId} disabled={disabled || sendDisabled} onClick={onSend}>
          Odeslat
        </PcButton>
      </div>
    </div>
  );
}
