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
    <div className="flex h-full bg-surface">
      <ul aria-label="Konverzace" className="w-56 shrink-0 space-y-1 border-r border-line bg-canvas p-2">
        {conversations.map((c) => (
          <li key={c.id}>
            <button
              type="button"
              aria-current={c.id === activeId}
              onClick={() => onSelect?.(c.id)}
              className={`flex min-h-12 w-full flex-col justify-center rounded-md px-3 text-left transition-colors ${
                c.id === activeId ? "bg-accent font-semibold text-white shadow-xs" : "text-ink hover:bg-line/70"
              }`}
            >
              <span className="truncate text-sm">{c.name}</span>
              {c.last && <span className={`truncate text-xs ${c.id === activeId ? "text-accent-soft" : "text-ink-muted"}`}>{c.last}</span>}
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
        className={`max-w-[75%] rounded-lg px-3.5 py-2.5 shadow-2xs ${
          mine ? "bg-accent text-white" : "border border-line bg-canvas text-ink"
        }`}
      >
        <p className={`text-[13px] ${mine ? "text-accent-soft" : "text-ink-muted"}`}>
          {from} · {time}
        </p>
        {text && <p className="mt-0.5 text-base">{text}</p>}
        {attachment && (
          <p className={`mt-1 inline-block rounded-lg px-2 py-0.5 text-sm font-medium ${mine ? "bg-white/15 text-white" : "bg-surface text-ink"}`}>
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
    <div className="border-t border-line bg-canvas p-2.5">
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
          className="h-11 flex-1 rounded-md border border-line-strong/60 bg-surface px-3.5 text-base text-ink shadow-2xs transition-colors focus:border-accent focus:outline-none"
        />
        <PcButton primary data-help-id={sendHelpId} disabled={disabled || sendDisabled} onClick={onSend}>
          Odeslat
        </PcButton>
      </div>
    </div>
  );
}
