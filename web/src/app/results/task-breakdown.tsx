"use client";
// Client islands of the detailed result view. They read the task reports kept in this tab's
// memory (detail-store.ts) and render nothing on the server, so there is no hydration mismatch.
import { useEffect, useSyncExternalStore } from "react";
import { explainTask, measureTask, type Check, type DetailRecord, type Mark } from "@/assessment/result-detail";
import { forgetResultDetails, resultDetailsSnapshot, subscribeResultDetails } from "./detail-store";

function useRecords() {
  return useSyncExternalStore(subscribeResultDetails, resultDetailsSnapshot, () => null);
}

type Key = { seq: number; testId: string; outcome: string };

/** The record of exactly this stored answer: same position, same task, same outcome. */
function recordFor(records: DetailRecord[] | null, k: Key): DetailRecord | undefined {
  const r = records?.[k.seq];
  return r && r.testId === k.testId && r.outcome === k.outcome ? r : undefined;
}

/** "Co jste udělali" and "Jak se to hodnotilo" for one task, when this tab still has the report. */
export function TaskBreakdown(props: Key) {
  const r = recordFor(useRecords(), props);
  if (!r) return null;
  const checks = explainTask(r);
  return (
    <div className="mt-3 space-y-3">
      {checks.length > 0 && (
        <div>
          <p className="text-base font-semibold">Co jste udělali</p>
          <CheckList checks={checks} />
        </div>
      )}
      <div>
        <p className="text-base font-semibold">Jak se to hodnotilo</p>
        <CheckList checks={measureTask(r)} />
      </div>
    </div>
  );
}

/** One line under the rules: says whether the step-by-step part is on this page and why not. */
export function DetailAvailability({ keys }: { keys: Key[] }) {
  const records = useRecords();
  const any = keys.some((k) => recordFor(records, k));
  return (
    <p className="mt-4 text-base text-ink-muted">
      {any
        ? "Rozbor jednotlivých kroků vidíte jen teď, na tomto počítači. Nikam se neukládá a po obnovení stránky nebo odchodu zmizí."
        : "Rozbor jednotlivých kroků je vidět jen hned po dokončení posouzení. Nikam se neukládá, proto ho teď už nevidíte. Výsledky úkolů a rady zůstávají."}
    </p>
  );
}

/** Drops the reports when a new person or a new run starts (code screen, Level 0, after deletion). */
export function ForgetResultDetails() {
  useEffect(() => forgetResultDetails(), []);
  return null;
}

const MARK_LABEL: Record<Mark, string> = { ok: "Hotovo", partly: "Zčásti", todo: "Ještě ne", info: "" };

function CheckList({ checks }: { checks: Check[] }) {
  return (
    <ul className="mt-1.5 space-y-1.5">
      {checks.map((c, i) => (
        <li key={i} className="flex items-start gap-2.5 text-base">
          <MarkIcon mark={c.mark} />
          <span>
            {MARK_LABEL[c.mark] && <span className="sr-only">{MARK_LABEL[c.mark]}: </span>}
            {c.textCs}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Shape carries the meaning (tick, half, arrow, dot), colour only supports it (WCAG 1.4.1). */
function MarkIcon({ mark }: { mark: Mark }) {
  const common = "mt-0.5 size-5 shrink-0";
  if (mark === "ok")
    return (
      <svg aria-hidden viewBox="0 0 20 20" className={`${common} text-ok`}>
        <path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  if (mark === "partly")
    return (
      <svg aria-hidden viewBox="0 0 20 20" className={`${common} text-accent`}>
        <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth={2} />
        <path d="M10 2a8 8 0 0 1 0 16z" fill="currentColor" />
      </svg>
    );
  if (mark === "todo")
    return (
      <svg aria-hidden viewBox="0 0 20 20" className={`${common} text-ink-muted`}>
        <path d="M10 15V5m-4 4l4-4 4 4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  return (
    <svg aria-hidden viewBox="0 0 20 20" className={`${common} text-ink-muted`}>
      <circle cx="10" cy="10" r="2.5" fill="currentColor" />
    </svg>
  );
}
