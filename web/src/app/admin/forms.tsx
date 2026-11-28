"use client";

import Link from "next/link";
import { useActionState, useState, type ChangeEvent, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import {
  adminLogin,
  createRound,
  updateRound,
  type LoginState,
  type RoundFormState,
} from "./actions";
import { Button, FormError, INPUT_CLASS } from "@/components/ui";
import { WorkplacePicker } from "./workplace-picker";

const INPUT = `${INPUT_CLASS} h-14`;

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(adminLogin, {});
  return (
    <form action={action} className="mt-8">
      <label htmlFor="password" className="text-base font-medium">
        Heslo
      </label>
      <input id="password" name="password" type="password" autoFocus required className={`${INPUT} mt-2`} />
      <FormError>{state.error}</FormError>
      <Button type="submit" disabled={pending} className="mt-5">
        Přihlásit
      </Button>
    </form>
  );
}

export type RoundValues = { name: string; startDate: string; endDate: string; code: string };

function Field({ id, label, hint, children }: { id: string; label: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="text-base font-medium">
        {label}
      </label>
      <div className="mt-2">{children}</div>
      {hint && (
        <p id={`${id}-hint`} className="mt-2 text-base text-ink-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

/**
 * Create or edit a round. Inputs are controlled, so React's form reset after the action
 * never wipes what the admin typed when the server sends back an error.
 * `onlyName`: the round has ended, so its dates and code are final.
 */
export function RoundForm({
  id,
  initial,
  catalog,
  initialWorkplaceIds,
  workplacesLocked = false,
  workplacesLockedReason,
  onlyName = false,
  cancelHref,
}: {
  id?: string;
  initial: RoundValues;
  catalog: { defaults: { id: string; name: string }[]; custom: { id: string; name: string }[] };
  initialWorkplaceIds: string[];
  workplacesLocked?: boolean;
  workplacesLockedReason?: string;
  onlyName?: boolean;
  cancelHref: string;
}) {
  const [state, action, pending] = useActionState<RoundFormState, FormData>(id ? updateRound : createRound, {});
  const [v, setV] = useState(initial);
  const set = (k: keyof RoundValues) => (e: ChangeEvent<HTMLInputElement>) =>
    setV((old) => ({ ...old, [k]: e.target.value }));

  return (
    <form action={action} className="mt-10 max-w-2xl space-y-7">
      {id && <input type="hidden" name="id" value={id} />}
      <Field id="name" label="Název průzkumu">
        <input id="name" name="name" value={v.name} onChange={set("name")} placeholder="Zima 2026" className={INPUT} />
      </Field>

      <div className="grid gap-7 sm:grid-cols-2">
        <Field id="startDate" label="Začátek">
          <input
            id="startDate"
            name="startDate"
            type="date"
            value={v.startDate}
            onChange={set("startDate")}
            disabled={onlyName}
            className={`${INPUT} disabled:opacity-60`}
          />
        </Field>
        <Field id="endDate" label="Konec (včetně)">
          <input
            id="endDate"
            name="endDate"
            type="date"
            value={v.endDate}
            onChange={set("endDate")}
            disabled={onlyName}
            className={`${INPUT} disabled:opacity-60`}
          />
        </Field>
      </div>

      <Field
        id="code"
        label="Kód pro zaměstnance"
        hint={
          onlyName
            ? "Průzkum skončil, takže termín ani kód už měnit nejde."
            : "Stejný pro všechny. Nechte navržený, nebo napište vlastní (4 až 20 písmen nebo číslic)."
        }
      >
        <input
          id="code"
          name="code"
          value={v.code}
          onChange={set("code")}
          disabled={onlyName}
          autoComplete="off"
          spellCheck={false}
          aria-describedby="code-hint"
          className={`${INPUT} font-semibold tracking-[0.15em] uppercase disabled:opacity-60`}
        />
      </Field>

      <WorkplacePicker
        defaults={catalog.defaults}
        existingCustom={catalog.custom}
        initialSelectedIds={initialWorkplaceIds}
        locked={workplacesLocked}
        lockedReason={workplacesLockedReason}
      />

      <FormError>{state.error}</FormError>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="submit" disabled={pending} className="sm:w-auto">
          {pending ? "Ukládám…" : id ? "Uložit změny" : "Založit průzkum"}
        </Button>
        <Link
          href={cancelHref}
          className="inline-flex min-h-14 items-center justify-center rounded-2xl px-6 text-lg font-semibold text-accent hover:bg-accent-soft"
        >
          Zrušit
        </Link>
      </div>
    </form>
  );
}

function SubmitButton({ children, className }: { children: ReactNode; className: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="secondary" disabled={pending} className={className}>
      {children}
    </Button>
  );
}

/** A button that asks once more before an action that cannot be undone. */
export function ConfirmAction({
  action,
  id,
  label,
  question,
  confirmLabel,
}: {
  action: (formData: FormData) => Promise<void>;
  id: string;
  label: string;
  question: string;
  confirmLabel: string;
}) {
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <Button variant="secondary" className="sm:w-auto" onClick={() => setAsking(true)}>
        {label}
      </Button>
    );
  }
  return (
    <form action={action} className="rounded-3xl border border-line-strong bg-surface p-5">
      <input type="hidden" name="id" value={id} />
      <p role="alert" className="text-lg">
        {question}
      </p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <SubmitButton className="text-attention sm:w-auto">{confirmLabel}</SubmitButton>
        <Button type="button" variant="quiet" className="sm:w-auto" onClick={() => setAsking(false)} autoFocus>
          Zpět
        </Button>
      </div>
    </form>
  );
}
