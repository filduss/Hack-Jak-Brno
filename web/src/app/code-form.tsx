"use client";

import { useActionState, useState } from "react";
import { enterCode, type FormState } from "./actions";
import { Button, FormError, INPUT_CLASS } from "@/components/ui";

export function CodeForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(enterCode, {});
  // Controlled, so React's post-action form reset never wipes a mistyped code the person wants to fix.
  const [code, setCode] = useState("");

  return (
    <form action={action} className="mt-10">
      <label htmlFor="code" className="sr-only">
        Váš kód
      </label>
      <input
        id="code"
        name="code"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        autoFocus
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        placeholder="ABC-DEF"
        aria-invalid={!!state.error}
        aria-describedby={state.error ? "code-error" : undefined}
        className={`${INPUT_CLASS} h-18 text-center text-3xl font-semibold tracking-[0.2em] uppercase placeholder:font-normal placeholder:text-line-strong/60`}
      />
      <div id="code-error">
        <FormError>{state.error}</FormError>
      </div>
      <Button type="submit" disabled={pending} className="mt-5">
        {pending ? "Ověřuji…" : "Pokračovat"}
      </Button>
    </form>
  );
}
