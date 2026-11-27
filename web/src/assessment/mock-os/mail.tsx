"use client";
import { useRef, useState, type ReactNode } from "react";
import { useStatus } from "./layout";

export interface MailMessage {
  id: string;
  fromName: string;
  fromAddress: string;
  to?: string;
  subject: string;
  date: string;
  body: ReactNode;
  attachments?: { id: string; name: string }[];
  unread?: boolean;
}

export function MailList({
  messages,
  selectedId,
  onSelect,
  highlightIds = [],
  compact = false,
}: {
  messages: MailMessage[];
  selectedId?: string;
  onSelect?(id: string): void;
  highlightIds?: string[];
  /** One line per row (from · subject), for lists that must show ~6 rows in little space. */
  compact?: boolean;
}) {
  return (
    <ul role="listbox" aria-label="Pošta" className="divide-y divide-slate-200">
      {messages.map((m) => {
        const hl = highlightIds.includes(m.id);
        return (
          <li key={m.id} role="option" aria-selected={selectedId === m.id}>
            <button
              type="button"
              onClick={() => onSelect?.(m.id)}
              className={`flex ${compact ? "min-h-9" : "min-h-14"} w-full items-center gap-2 border-l-4 px-3 py-1 text-left ${
                hl ? "border-emerald-600 bg-emerald-50" : "border-transparent"
              } ${selectedId === m.id ? "bg-sky-100" : "hover:bg-slate-50"}`}
            >
              <span className="w-4 text-emerald-700">{hl ? "✓" : ""}</span>
              {compact ? (
                <span className="min-w-0 flex-1 truncate text-sm">
                  <span className={m.unread ? "font-bold" : ""}>{m.fromName}</span> · <span className="text-slate-700">{m.subject}</span>
                </span>
              ) : (
                <span className="min-w-0 flex-1">
                  <span className={`block truncate text-sm ${m.unread ? "font-bold" : ""}`}>{m.fromName}</span>
                  <span className="block truncate text-sm text-slate-700">{m.subject}</span>
                </span>
              )}
              <span className="text-xs text-slate-500">{m.date}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function SenderLabel({ name, address, onReveal }: { name: string; address: string; onReveal?(): void }) {
  const [shown, setShown] = useState(false);
  const revealed = useRef(false);
  const show = () => {
    setShown(true);
    if (!revealed.current) {
      revealed.current = true;
      onReveal?.();
    }
  };
  return (
    <span className="relative inline-block">
      <button
        type="button"
        data-help-id="sender"
        onMouseEnter={show}
        onFocus={show}
        onMouseLeave={() => setShown(false)}
        onBlur={() => setShown(false)}
        className="min-h-11 font-semibold underline decoration-dotted"
      >
        {name}
      </button>
      {shown && (
        <span role="tooltip" className="absolute top-full left-0 z-20 rounded border border-slate-500 bg-yellow-50 px-2 py-1 text-sm font-normal whitespace-nowrap shadow">
          {address}
        </span>
      )}
    </span>
  );
}

export function SafeLink({ text, realUrl, onOpen, onReveal }: { text: string; realUrl: string; onOpen(): void; onReveal?(): void }) {
  const { set } = useStatus();
  const revealed = useRef(false);
  const reveal = () => {
    set(realUrl);
    if (!revealed.current) {
      revealed.current = true;
      onReveal?.();
    }
  };
  return (
    <a
      href="#"
      data-help-id="link"
      onMouseEnter={reveal}
      onFocus={reveal}
      onMouseLeave={() => set("")}
      onBlur={() => set("")}
      onClick={(e) => {
        e.preventDefault();
        onOpen();
      }}
      className="inline-block min-h-11 py-2 text-blue-700 underline"
    >
      {text}
    </a>
  );
}

export function MailView({
  message,
  actions,
  onAction,
  onAttachmentClick,
  onSenderReveal,
}: {
  message: MailMessage;
  actions?: { id: string; label: string; icon?: string; tone?: "danger" | "default"; helpId?: string }[];
  onAction?(id: string): void;
  onAttachmentClick?(id: string): void;
  onSenderReveal?(): void;
}) {
  return (
    <article className="flex h-full flex-col">
      {actions && (
        <div className="flex flex-wrap gap-2 border-b border-slate-300 bg-slate-50 p-2">
          {actions.map((a) => (
            <button
              key={a.id}
              type="button"
              data-help-id={a.helpId ?? `action-${a.id}`}
              onClick={() => onAction?.(a.id)}
              className={`inline-flex min-h-11 items-center gap-1 rounded border-2 px-3 text-sm font-medium ${
                a.tone === "danger" ? "border-red-700 text-red-800 hover:bg-red-50" : "border-slate-500 hover:bg-slate-100"
              }`}
            >
              {a.icon && <span aria-hidden>{a.icon}</span>}
              {a.label}
            </button>
          ))}
        </div>
      )}
      <div className="border-b border-slate-200 p-3">
        <h3 className="text-lg font-semibold">{message.subject}</h3>
        <p className="text-sm text-slate-700">
          Od: <SenderLabel name={message.fromName} address={message.fromAddress} onReveal={onSenderReveal} />
        </p>
        {message.to && <p className="text-sm text-slate-700">Komu: {message.to}</p>}
        <p className="text-xs text-slate-500">{message.date}</p>
      </div>
      <div className="flex-1 space-y-3 overflow-auto p-3 text-base">{message.body}</div>
      {message.attachments && message.attachments.length > 0 && (
        <div className="flex gap-2 border-t border-slate-200 p-2">
          {message.attachments.map((a) => (
            <button
              key={a.id}
              type="button"
              data-help-id={`attachment-${a.id}`}
              onClick={() => onAttachmentClick?.(a.id)}
              className="inline-flex min-h-11 items-center gap-1 rounded border-2 border-slate-400 px-3 text-sm hover:bg-slate-100"
            >
              📎 {a.name}
            </button>
          ))}
        </div>
      )}
    </article>
  );
}

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function AttachmentChip({ name, onRemove }: { name: string; onRemove?(): void }) {
  return (
    <span className="inline-flex min-h-9 items-center gap-1 rounded-full border-2 border-slate-500 bg-slate-100 px-3 text-sm">
      📎 {name}
      {onRemove && (
        <button type="button" aria-label={`Odebrat přílohu ${name}`} onClick={onRemove} className="size-7 rounded-full hover:bg-slate-300">
          ×
        </button>
      )}
    </span>
  );
}

export function RecipientInput({
  chips,
  suggestions,
  onAdd,
  onRemove,
  label,
}: {
  chips: { id: string; label: string }[];
  suggestions: { id: string; label: string }[];
  onAdd(id: string): void;
  onRemove(id: string): void;
  label: string;
}) {
  const [q, setQ] = useState("");
  const matches = q.trim()
    ? suggestions.filter((s) => !chips.some((c) => c.id === s.id) && norm(s.label).includes(norm(q.trim())))
    : [];
  const add = (id: string) => {
    onAdd(id);
    setQ("");
  };
  return (
    <div className="relative">
      <div className="flex flex-wrap items-center gap-2 rounded border-2 border-slate-600 bg-white p-1">
        <span className="px-1 text-sm font-medium">{label}</span>
        {chips.map((c) => (
          <span key={c.id} className="inline-flex min-h-9 items-center gap-1 rounded bg-sky-100 px-2 text-sm">
            {c.label}
            <button type="button" aria-label={`Odebrat ${c.label}`} onClick={() => onRemove(c.id)} className="size-7 rounded hover:bg-sky-300">
              ×
            </button>
          </span>
        ))}
        <input
          aria-label={label}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && matches[0]) {
              e.preventDefault();
              add(matches[0].id);
            }
          }}
          className="h-9 min-w-32 flex-1 px-1 text-base outline-none"
        />
      </div>
      {matches.length > 0 && (
        <ul role="listbox" className="absolute top-full left-0 z-20 mt-1 w-72 rounded border border-slate-500 bg-white shadow-lg">
          {matches.map((m) => (
            <li key={m.id}>
              <button type="button" role="option" aria-selected={false} onClick={() => add(m.id)} className="min-h-11 w-full px-3 text-left text-sm hover:bg-sky-100">
                {m.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
