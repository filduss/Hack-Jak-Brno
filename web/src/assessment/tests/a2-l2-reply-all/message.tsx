import type { MailMessage } from "../../mock-os";
import type { Mail } from "./score";

/** Mail as the mock mail kit shows it; `read` = ids the person has opened (no longer unread). */
export function toMessage(m: Mail, read: ReadonlySet<string>): MailMessage {
  return {
    id: m.id,
    fromName: m.fromName,
    fromAddress: m.fromAddress,
    to: m.to,
    subject: m.subject,
    date: m.date,
    body: (
      <>
        {m.paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        <p className="text-slate-700">{m.signature}</p>
      </>
    ),
    unread: m.unread && !read.has(m.id),
  };
}
