"use client";
// Phone app views mirroring mock-os/chat.tsx, mock-os/mail.tsx, and mock-os/files.tsx (no emojis or decorative icons).
import { useState, type ReactNode } from "react";
import { FileKindBadge, type FileKind } from "../mock-os/files";
import type { MailMessage } from "../mock-os/mail";
import { BottomBar } from "./chrome";

export function ChatThread({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-2.5 p-3.5">{children}</div>;
}

export function ChatBubble({
  from,
  time,
  text,
  attachment,
  mine = false,
}: {
  from: string;
  time: string;
  text?: string;
  attachment?: string;
  mine?: boolean;
}) {
  return (
    <div className={`os-pop-in flex ${mine ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 shadow-2xs ${
          mine ? "bg-sky-600 text-white" : "border border-slate-200/80 bg-white text-slate-900"
        }`}
      >
        <p className={`text-xs ${mine ? "text-sky-100" : "text-slate-500"}`}>
          {from} · {time}
        </p>
        {text && <p className="mt-0.5 text-base leading-snug">{text}</p>}
        {attachment && (
          <p className={`mt-1 inline-block rounded-lg px-2 py-0.5 text-sm font-medium ${mine ? "bg-white/15 text-white" : "bg-slate-100 text-slate-800"}`}>
            Příloha: {attachment}
          </p>
        )}
      </div>
    </div>
  );
}

export function ChatComposer({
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
  onChange: (v: string) => void;
  attachments: { id: string; name: string }[];
  onAttachClick: () => void;
  onRemoveAttachment: (id: string) => void;
  onSend: () => void;
  sendDisabled?: boolean;
  attachHelpId?: string;
  sendHelpId?: string;
  disabled?: boolean;
}) {
  return (
    <BottomBar>
      {attachments.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-2">
          {attachments.map((a) => (
            <span
              key={a.id}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-slate-300 bg-slate-100 px-3 text-sm text-slate-800"
            >
              <span>Příloha: {a.name}</span>
              {!disabled && (
                <button
                  type="button"
                  aria-label={`Odebrat přílohu ${a.name}`}
                  onClick={() => onRemoveAttachment(a.id)}
                  className="inline-flex size-7 items-center justify-center rounded-full text-slate-500 active:bg-slate-200"
                >
                  ×
                </button>
              )}
            </span>
          ))}
        </div>
      )}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          aria-label="Přiložit soubor"
          data-help-id={attachHelpId}
          disabled={disabled}
          onClick={onAttachClick}
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-700 transition-colors active:bg-slate-100 disabled:opacity-40"
        >
          Přiložit
        </button>
        <input
          aria-label="Napište zprávu"
          placeholder="Napište zprávu…"
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !sendDisabled && onSend()}
          onFocus={(e) => {
            const el = e.currentTarget;
            window.setTimeout(() => el.scrollIntoView({ block: "nearest" }), 300);
          }}
          className="min-h-11 min-w-0 flex-1 rounded-full border border-slate-300 bg-slate-50 px-4 text-base text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none"
        />
        <button
          type="button"
          aria-label="Odeslat"
          data-help-id={sendHelpId}
          disabled={disabled || sendDisabled}
          onClick={onSend}
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full bg-sky-600 px-4 text-sm font-semibold text-white transition-all active:scale-95 active:bg-sky-700 disabled:opacity-40"
        >
          Odeslat
        </button>
      </div>
    </BottomBar>
  );
}

export function MailListMobile({
  messages,
  onSelect,
  highlightIds = [],
}: {
  messages: MailMessage[];
  onSelect?: (id: string) => void;
  highlightIds?: string[];
}) {
  return (
    <ul role="listbox" aria-label="Pošta" className="mx-3 mt-2 divide-y divide-slate-100 overflow-hidden rounded-2xl bg-white ring-1 ring-slate-900/6">
      {messages.map((m) => {
        const hl = highlightIds.includes(m.id);
        return (
          <li key={m.id} role="option" aria-selected={hl}>
            <button
              type="button"
              data-help-id={`mail-${m.id}`}
              onClick={() => onSelect?.(m.id)}
              className={`flex min-h-14 w-full items-center gap-3 border-l-4 px-4 py-2.5 text-left transition-colors active:bg-slate-50 ${
                hl ? "border-sky-600 bg-sky-50/70" : "border-transparent"
              }`}
            >
              <span className={`size-2.5 shrink-0 rounded-full ${m.unread ? "bg-sky-600" : "bg-transparent"}`}>
                {m.unread && <span className="sr-only">Nepřečtené</span>}
              </span>
              <span className="min-w-0 flex-1">
                <span className={`block truncate text-base ${m.unread ? "font-bold" : "font-medium"} text-slate-900`}>
                  {m.fromName}
                </span>
                <span className="block truncate text-sm text-slate-600">{m.subject}</span>
              </span>
              <span className="shrink-0 text-xs text-slate-500">
                {hl && <span className="mr-1 font-bold text-sky-700">✓</span>}
                {m.date}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function MailRead({
  message,
  onSenderReveal,
  onAttachmentClick,
  footer,
}: {
  message: MailMessage;
  onSenderReveal?: () => void;
  onAttachmentClick?: (id: string) => void;
  footer?: ReactNode;
}) {
  const [addressOpen, setAddressOpen] = useState(false);
  const toggleSender = () => {
    setAddressOpen((o) => !o);
    onSenderReveal?.();
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-white">
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="border-b border-slate-200/80 px-4 py-3.5">
          <h3 className="text-lg leading-snug font-semibold text-slate-900">{message.subject}</h3>
          <button
            type="button"
            data-help-id="sender"
            aria-expanded={addressOpen}
            onClick={toggleSender}
            className="mt-2 flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left transition-colors active:bg-slate-100"
          >
            <span className="min-w-0 flex-1">
              <span className="block truncate text-base font-semibold text-slate-900">{message.fromName}</span>
              {addressOpen ? (
                <span className="block font-mono text-sm break-all text-slate-800">{message.fromAddress}</span>
              ) : (
                <span className="block text-sm text-slate-500">Klepněte pro zobrazení adresy</span>
              )}
            </span>
            <span className="shrink-0 text-xs font-semibold text-sky-700">{addressOpen ? "Skrýt" : "Adresa"}</span>
          </button>
          <p className="mt-2 text-sm text-slate-500">
            {message.to ? `Komu: ${message.to} · ` : ""}
            {message.date}
          </p>
        </div>
        <div className="space-y-3 p-4 text-base leading-relaxed text-slate-800">{message.body}</div>
        {message.attachments && message.attachments.length > 0 && (
          <div className="flex flex-wrap gap-2 border-t border-slate-200/80 px-4 py-3">
            {message.attachments.map((a) => (
              <button
                key={a.id}
                type="button"
                data-help-id="attachment"
                onClick={() => onAttachmentClick?.(a.id)}
                className="inline-flex min-h-11 items-center rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-sm font-medium text-slate-800 transition-colors active:bg-slate-100"
              >
                <span>Příloha: {a.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      {footer}
    </div>
  );
}

export function FileRowMobile({
  name,
  kind,
  meta,
  onClick,
  trailing,
  selected,
  helpId,
}: {
  name: string;
  kind: FileKind;
  meta?: string;
  onClick?: () => void;
  trailing?: ReactNode;
  selected?: boolean;
  helpId?: string;
}) {
  const cls = `flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left transition-colors ${
    selected ? "bg-sky-50/90" : ""
  }`;
  const inner = (
    <>
      <FileKindBadge kind={kind} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-base font-medium text-slate-900">{name}</span>
        {meta && <span className="block truncate text-sm text-slate-500">{meta}</span>}
      </span>
      {trailing && <span className="shrink-0">{trailing}</span>}
    </>
  );

  if (onClick) {
    return (
      <button type="button" data-help-id={helpId} onClick={onClick} className={`${cls} active:bg-slate-100`}>
        {inner}
      </button>
    );
  }
  return (
    <div data-help-id={helpId} className={cls}>
      {inner}
    </div>
  );
}
