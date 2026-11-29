"use client";
// Workplace as a sentence the person finishes: "Pracuji …". Each option is a card with a real
// checkbox (native keyboard: Tab to a card, Space to tick); several may be ticked, for people who
// work on more wards (docs/notes/2026-11-28-1640-jakub-several-workplaces.md). The first ticked
// ending (list order) fills the blank in the heading, "a další" marks more ("Pracuji na interně a další."). Two columns on desktop so all ten fit on one screen without scrolling;
// a dropdown would hide the choices, which is harder for people new to computers.
import { useActionState, useId, useState } from "react";
import { chooseWorkplace, type FormState } from "@/app/actions";
import { grantRunStep } from "@/app/run-gate";
import { Button, FormError } from "@/components/ui";
import type { WorkplaceScreenMode } from "@/lib/workplaces";

type Option = { id: string; label: string };

export function WorkplaceForm({ workplaces, mode }: { workplaces: Option[]; mode: WorkplaceScreenMode }) {
  const [state, action, pending] = useActionState<FormState, FormData>(chooseWorkplace, {});
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [clientError, setClientError] = useState<string>();
  const headingId = useId();

  const selected = workplaces.filter((w) => selectedIds.has(w.id));

  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (selected.length === 0) {
          e.preventDefault();
          setClientError("Vyberte prosím, kde pracujete. Stačí klepnout na jednu nebo více možností.");
        } else grantRunStep("assessment");
      }}
    >
      {/* One fixed size, so the longest ending still fits on one line on desktop and nothing jumps.
          On a phone the ending wraps to up to three lines, so that height is reserved up front:
          otherwise ticking a card grows the heading and the list jumps under the finger. */}
      <h1
        id={headingId}
        className="min-h-[3.75em] text-[1.625rem] leading-tight font-semibold tracking-tight sm:min-h-0 sm:text-[2rem]"
      >
        {mode === "sentence" ? "Pracuji " : "Moje pracoviště: "}
        {selected.length > 0 ? (
          <span className="text-accent">
            {selected[0].label}
            {selected.length > 1 && " a další"}
            {mode === "sentence" ? "." : ""}
          </span>
        ) : (
          <>
            <span
              aria-hidden
              className="inline-block w-36 translate-y-1 border-b-[3px] border-dotted border-line-strong"
            />
            <span className="sr-only">…</span>
          </>
        )}
      </h1>
      <p className="mt-1 text-lg text-ink-muted">
        Vyberte, kde pracujete. Když na více místech, zaškrtněte všechna. Pomůže nám to připravit školení pro vaše pracoviště.
      </p>

      <fieldset aria-labelledby={headingId} className="mt-4 grid auto-rows-fr gap-2 sm:grid-cols-2">
        {workplaces.map((w) => {
          return (
            <label
              key={w.id}
              className="choice-card min-h-[3.125rem] gap-3.5 rounded-2xl px-4 py-2 text-lg leading-snug"
            >
              <input
                type="checkbox"
                name="workplaceId"
                value={w.id}
                checked={selectedIds.has(w.id)}
                onChange={(e) => {
                  const next = new Set(selectedIds);
                  if (e.target.checked) next.add(w.id);
                  else next.delete(w.id);
                  setSelectedIds(next);
                  setClientError(undefined);
                }}
              />
              {w.label}
            </label>
          );
        })}
      </fieldset>

      <FormError>{clientError ?? state.error}</FormError>
      <Button type="submit" disabled={pending} className="mt-4 sm:max-w-sm">
        {pending ? "Ukládám…" : "Pokračovat"}
      </Button>
    </form>
  );
}
