"use client";
// Workplace as a sentence the person finishes: "Pracuji …". Each option is a card with a real
// radio button (native keyboard: Tab into the group, arrows to move), and the chosen ending fills
// the blank in the heading. Two columns on desktop so all ten fit on one screen without scrolling;
// a dropdown would hide the choices, which is harder for people new to computers.
import { useActionState, useId, useState } from "react";
import { chooseWorkplace, type FormState } from "@/app/actions";
import { grantRunStep } from "@/app/run-gate";
import { Button, FormError } from "@/components/ui";

type Option = { id: string; phrase: string };

export function WorkplaceForm({ workplaces }: { workplaces: Option[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(chooseWorkplace, {});
  const [selectedId, setSelectedId] = useState<string>();
  const [clientError, setClientError] = useState<string>();
  const headingId = useId();

  const selected = workplaces.find((w) => w.id === selectedId);

  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!selected) {
          e.preventDefault();
          setClientError("Vyberte prosím, kde pracujete. Stačí klepnout na jednu z možností.");
        } else grantRunStep("assessment");
      }}
    >
      {/* One fixed size, so the longest ending still fits on one line on desktop and nothing jumps. */}
      <h1 id={headingId} className="text-[2rem] leading-tight font-semibold tracking-tight">
        Pracuji{" "}
        {selected ? (
          <span className="text-accent">{selected.phrase}.</span>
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
        Vyberte, co o vás platí nejvíc. Pomůže nám to připravit školení pro vaše pracoviště.
      </p>

      <fieldset aria-labelledby={headingId} className="mt-4 grid auto-rows-fr gap-2 sm:grid-cols-2">
        {workplaces.map((w) => {
          return (
            <label
              key={w.id}
              className="choice-card min-h-[3.125rem] gap-3.5 rounded-2xl px-4 py-2 text-lg leading-snug"
            >
              <input
                type="radio"
                name="workplaceId"
                value={w.id}
                checked={w.id === selectedId}
                onChange={() => {
                  setSelectedId(w.id);
                  setClientError(undefined);
                }}
              />
              {w.phrase}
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
