"use client";

import { useActionState, useState } from "react";
import { adminLogin, createCodes, type CodesState, type LoginState } from "./actions";
import { Button, FormError, INPUT_CLASS } from "@/components/ui";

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

export function CodesForm() {
  const [state, action, pending] = useActionState<CodesState, FormData>(createCodes, {});
  const [copied, setCopied] = useState(false);

  return (
    <div>
      <form action={action} className="flex flex-col gap-3 sm:flex-row sm:items-end print:hidden">
        <div className="sm:w-40">
          <label htmlFor="count" className="text-base font-medium">
            Počet kódů
          </label>
          <input
            id="count"
            name="count"
            type="number"
            min={1}
            max={500}
            defaultValue={20}
            className={`${INPUT} mt-2`}
          />
        </div>
        <Button type="submit" disabled={pending} className="sm:w-auto">
          {pending ? "Vytvářím…" : "Vytvořit kódy"}
        </Button>
      </form>
      <FormError>{state.error}</FormError>

      {state.codes && (
        <div className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
            <p className="text-base text-ink-muted">
              Nové kódy ({state.codes.length}). Rozdejte je tak, aby nikdo nezapisoval, kdo dostal který.
            </p>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                className="min-h-11 w-auto px-4 text-base"
                onClick={async () => {
                  await navigator.clipboard.writeText(state.codes!.join("\n"));
                  setCopied(true);
                }}
              >
                {copied ? "Zkopírováno" : "Kopírovat"}
              </Button>
              <Button variant="secondary" className="min-h-11 w-auto px-4 text-base" onClick={() => window.print()}>
                Vytisknout
              </Button>
            </div>
          </div>
          <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {state.codes.map((c) => (
              <li
                key={c}
                className="rounded-xl border border-line bg-canvas px-3 py-3 text-center font-mono text-lg tracking-wider"
              >
                {c}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
