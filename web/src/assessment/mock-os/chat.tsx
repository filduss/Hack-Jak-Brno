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
    <div className="flex h-full">
      <ul aria-label="Konverzace" className="w-56 shrink-0 divide-y divide-slate-200 border-r border-slate-300 bg-slate-50">
        {conversations.map((c) => (
          <li key={c.id}>
            <button
              type="button"
              aria-current={c.id === activeId}
              onClick={() => onSelect?.(c.id)}
              className={`flex min-h-14 w-full flex-col justify-center px-3 text-left ${c.id === activeId ? "bg-sky-100 font-semibold" : "hover:bg-slate-100"}`}
            >
              <span className="text-sm">
                {c.id === activeId ? "● " : ""}
                {c.name}
              </span>
              {c.last && <span className="truncate text-xs text-slate-600">{c.last}</span>}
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
    <div className={`mb-3 flex ${mine ? "justify-end" : ""}`}>
      <div className={`max-w-[75%] rounded-lg px-3 py-2 ${mine ? "bg-sky-100" : "bg-slate-100"}`}>
        <p className="text-xs text-slate-600">
          {from} · {time}
        </p>
        {text && <p className="text-base">{text}</p>}
        {attachment && <p className="text-base">📎 {attachment}</p>}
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
    <div className="border-t border-slate-300 bg-white p-2">
      {attachments.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-2">
          {attachments.map((a) => (
            <AttachmentChip key={a.id} name={a.name} onRemove={disabled ? undefined : () => onRemoveAttachment(a.id)} />
          ))}
        </div>
      )}
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Přiložit soubor"
          data-help-id={attachHelpId}
          disabled={disabled}
          onClick={onAttachClick}
          className="inline-flex size-11 items-center justify-center rounded border-2 border-slate-500 text-xl hover:bg-slate-100"
        >
          📎
        </button>
        <input
          aria-label="Napište zprávu"
          placeholder="Napište zprávu…"
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !sendDisabled && onSend()}
          className="h-11 flex-1 rounded border-2 border-slate-600 px-3 text-base"
        />
        <PcButton primary data-help-id={sendHelpId} disabled={disabled || sendDisabled} onClick={onSend}>
          Odeslat
        </PcButton>
      </div>
    </div>
  );
}
