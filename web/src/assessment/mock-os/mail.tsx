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
    <ul role="listbox" aria-label="Pošta" className="divide-y divide-line">
      {messages.map((m) => {
        const hl = highlightIds.includes(m.id);
        return (
          <li key={m.id} role="option" aria-selected={selectedId === m.id}>
            <button
              type="button"
              data-help-id={`mail-${m.id}`}
              onClick={() => onSelect?.(m.id)}
              className={`flex ${compact ? "min-h-9" : "min-h-14"} w-full items-center gap-2 border-l-4 px-3 py-1 text-left transition-colors ${
                hl ? "border-ok bg-ok-soft/90" : "border-transparent"
              } ${selectedId === m.id ? "bg-accent-soft/70" : "hover:bg-canvas"}`}
            >
              <span className="flex w-4 justify-center text-sm font-bold text-ok">
                {hl ? "✓" : m.unread ? <span className="size-2.5 rounded-full bg-accent"><span className="sr-only">Nepřečtené</span></span> : ""}
              </span>
              {compact ? (
                <span className="min-w-0 flex-1 truncate text-sm">
                  <span className={m.unread ? "font-bold text-ink" : "font-medium text-ink"}>{m.fromName}</span> ·{" "}
                  <span className="text-ink-muted">{m.subject}</span>
                </span>
              ) : (
                <span className="min-w-0 flex-1">
                  <span className={`block truncate text-sm ${m.unread ? "font-bold text-ink" : "font-medium text-ink"}`}>{m.fromName}</span>
                  <span className="block truncate text-sm text-ink-muted">{m.subject}</span>
                </span>
              )}
              <span className="text-[13px] text-ink-muted">{m.date}</span>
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
        className="min-h-11 font-semibold text-slate-900 underline decoration-slate-400 decoration-dotted underline-offset-4"
      >
        {name}
      </button>
      {shown && (
        <span
          role="tooltip"
          className="os-pop-in absolute top-full left-0 z-20 rounded-lg bg-slate-900 px-2.5 py-1 font-mono text-xs font-normal whitespace-nowrap text-white shadow-lg"
        >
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
      className="inline-block min-h-11 py-2 font-medium text-accent underline underline-offset-2 hover:text-accent-strong"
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
    <article className="flex h-full flex-col bg-surface">
      {actions && (
        <div className="flex flex-wrap gap-2 border-b border-line bg-canvas p-2.5">
          {actions.map((a) => (
            <button
              key={a.id}
              type="button"
              data-help-id={a.helpId ?? `action-${a.id}`}
              onClick={() => onAction?.(a.id)}
              className={`inline-flex min-h-10 items-center rounded-md border px-3 text-sm font-medium shadow-2xs transition-all active:scale-[0.98] ${
                a.tone === "danger"
                  ? "border-red-300 bg-surface text-red-800 hover:bg-red-50"
                  : "border-line-strong/60 bg-surface text-ink hover:bg-canvas"
              }`}
            >
              {a.label}
            </button>
          ))}
        </div>
      )}
      <div className="border-b border-line px-4 py-3">
        <h3 className="text-lg font-semibold text-ink">{message.subject}</h3>
        <p className="text-sm text-ink">
          Od: <SenderLabel name={message.fromName} address={message.fromAddress} onReveal={onSenderReveal} />
        </p>
        {message.to && <p className="text-sm text-ink-muted">Komu: {message.to}</p>}
        <p className="mt-0.5 text-[13px] text-ink-muted">{message.date}</p>
      </div>
      <div className="flex-1 space-y-3 overflow-auto p-4 text-base text-ink">{message.body}</div>
      {message.attachments && message.attachments.length > 0 && (
        <div className="flex gap-2 border-t border-line p-3">
          {message.attachments.map((a) => (
            <button
              key={a.id}
              type="button"
              data-help-id={`attachment-${a.id}`}
              onClick={() => onAttachmentClick?.(a.id)}
              className="inline-flex min-h-10 items-center rounded-md border border-line-strong/60 bg-canvas px-3 text-sm font-medium text-ink transition-colors hover:bg-[#eeece6]"
            >
              Příloha: {a.name}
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
    <span className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line-strong/50 bg-canvas px-3 text-sm font-medium text-ink">
      <span>Příloha: {name}</span>
      {onRemove && (
        <button type="button" aria-label={`Odebrat přílohu ${name}`} onClick={onRemove} className="size-7 rounded-full text-ink-muted hover:bg-line">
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
      <div className="flex flex-wrap items-center gap-2 rounded-md border border-line-strong/60 bg-surface p-1.5 transition-colors focus-within:border-accent">
        <span className="px-1.5 text-sm font-medium text-ink-muted">{label}</span>
        {chips.map((c) => (
          <span key={c.id} className="inline-flex min-h-9 items-center gap-1 rounded-full bg-accent-soft px-2.5 text-sm font-medium text-accent-strong ring-1 ring-accent/25">
            {c.label}
            <button type="button" aria-label={`Odebrat ${c.label}`} onClick={() => onRemove(c.id)} className="size-7 rounded-full hover:bg-accent/15">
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
        <ul role="listbox" className="os-pop-in absolute top-full left-0 z-20 mt-1 w-72 overflow-hidden rounded-md border border-line bg-surface shadow-xl">
          {matches.map((m) => (
            <li key={m.id}>
              <button type="button" role="option" aria-selected={false} onClick={() => add(m.id)} className="min-h-11 w-full px-3 text-left text-sm transition-colors hover:bg-accent-soft/75">
                {m.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
