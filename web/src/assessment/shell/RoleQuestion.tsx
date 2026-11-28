"use client";
// "Pracuji …": the position-group question before the tasks. Same pattern as the workplace step:
// a first-person sentence the chosen card completes. Real radio buttons give Tab + arrow keys and
// screen-reader grouping for free. Used by the real flow (/assessment) and the dev run.
import { useState } from "react";
import type { Role } from "../test-types";
import { ROLE_PHRASES } from "./areas";

interface RoleQuestionProps {
  /** Preselected role; the person can still change it. */
  role?: Role;
  /** Called when "Začít" is pressed (the real flow stores the role). An error text blocks the start. */
  save?: (role: Role) => Promise<string | undefined>;
  onStart: (role: Role) => void;
}

export function RoleQuestion({ role: initial, save, onStart }: RoleQuestionProps) {
  const [role, setRole] = useState<Role | null>(initial ?? null);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string>();

  const start = async () => {
    if (!role) {
      setError("Vyberte prosím svou pozici. Stačí klepnout na jednu z možností.");
      return;
    }
    if (starting) return;
    if (save) {
      setStarting(true);
      setError(undefined);
      let e: string | undefined;
      try {
        e = await save(role);
      } catch {
        e = "Výběr se nepodařilo uložit. Zkontrolujte připojení a zkuste to znovu.";
      }
      setStarting(false);
      if (e) {
        setError(e);
        return;
      }
    }
    onStart(role);
  };

  return (
    <div className="my-auto w-full">
      <h1 id="role-heading" className="text-[2rem] leading-tight font-semibold tracking-tight">
        Pracuji{" "}
        {role ? (
          <span className="text-accent">{ROLE_PHRASES[role].phrase}.</span>
        ) : (
          <>
            <span aria-hidden className="inline-block w-36 translate-y-1 border-b-[3px] border-dotted border-line-strong" />
            <span className="sr-only">…</span>
          </>
        )}
      </h1>
      <p className="mt-2 text-lg text-ink-muted">
        Ještě poslední otázka. Pak vás čeká několik krátkých úloh na počítači, asi na 5 minut. Nejde o zkoušku.
      </p>
      <fieldset aria-labelledby="role-heading" className="mt-5 grid max-w-2xl gap-2.5 sm:gap-3.5 tall:mt-8">
        {(Object.keys(ROLE_PHRASES) as Role[]).map((r) => (
          <label key={r} className="choice-card px-4 py-3.5 sm:min-h-[4.75rem] sm:gap-5 sm:px-6">
            <input
              type="radio"
              name="role"
              value={r}
              checked={role === r}
              onChange={() => {
                setRole(r);
                setError(undefined);
              }}
            />
            <span>
              <span className="block text-lg leading-snug font-medium sm:text-xl">{ROLE_PHRASES[r].phrase}</span>
              <span className="mt-1 block text-base leading-snug text-ink-muted">{ROLE_PHRASES[r].hint}</span>
            </span>
          </label>
        ))}
      </fieldset>
      {error && (
        <p role="alert" className="mt-3 rounded-xl bg-attention-soft px-4 py-3 text-base text-attention">
          {error}
        </p>
      )}
      <button
        type="button"
        disabled={starting}
        onClick={start}
        className="mt-5 inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-accent px-6 text-lg font-semibold text-white shadow-[0_2px_8px_rgba(14,110,103,0.22)] transition-all hover:bg-accent-strong active:scale-[0.98] disabled:opacity-40 sm:max-w-sm tall:mt-8"
      >
        {starting ? (
          "Ukládám…"
        ) : (
          <>
            Začít
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              className="size-5 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14" />
              <path d="m13 6 6 6-6 6" />
            </svg>
          </>
        )}
      </button>
    </div>
  );
}
