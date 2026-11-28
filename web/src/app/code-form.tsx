"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { enterCode, type FormState } from "./actions";
import { Button, FormError, INPUT_CLASS } from "@/components/ui";
import { CONSENT_FIELD, CONSENT_VALUE } from "@/lib/consent";

// The code and the consent to take part (GDPR Art. 6(1)(a), 7). The checkbox starts unticked
// (CJEU C-673/17 Planet49) and the server checks it again in enterCode. The key facts sit right
// under it (first layer of the notice); everything else is one link away on /privacy.
export function CodeForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(enterCode, {});
  // Controlled, so React's post-action form reset never wipes a mistyped code or the tick.
  const [code, setCode] = useState("");
  const [consent, setConsent] = useState(false);
  const codeError = state.field !== "consent" ? state.error : undefined;
  const consentError = state.field === "consent" ? state.error : undefined;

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
        aria-invalid={!!codeError}
        aria-describedby={codeError ? "code-error" : undefined}
        className={`${INPUT_CLASS} h-18 text-center text-3xl font-semibold tracking-[0.2em] uppercase`}
      />
      <div id="code-error">
        <FormError>{codeError}</FormError>
      </div>

      <label
        htmlFor="consent"
        className={`mt-5 flex min-h-14 cursor-pointer items-center gap-4 rounded-2xl border bg-surface px-5 py-3 ${
          consentError ? "border-attention" : "border-line-strong"
        }`}
      >
        <input
          id="consent"
          type="checkbox"
          name={CONSENT_FIELD}
          value={CONSENT_VALUE}
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          aria-invalid={!!consentError}
          aria-describedby={consentError ? "consent-info consent-error" : "consent-info"}
          className="size-7 shrink-0 cursor-pointer accent-accent"
        />
        <span className="text-lg">
          Souhlasím s podmínkami účasti<span aria-hidden> *</span>
        </span>
      </label>
      <div id="consent-error">
        <FormError>{consentError}</FormError>
      </div>
      <p id="consent-info" className="mt-3 text-base text-ink-muted">
        <span aria-hidden>* </span>
        Účast je dobrovolná a odmítnutí nemá žádné následky. Nikdo neuvidí vaše výsledky pod vaším jménem a nejde o
        hodnocení vaší práce. Souhlas můžete kdykoli odvolat.{" "}
        <Link href="/privacy" className="font-medium text-accent underline underline-offset-4">
          Celé podmínky a ochrana údajů
        </Link>
      </p>

      <Button type="submit" disabled={pending} className="mt-6">
        {pending ? "Ověřuji…" : "Pokračovat"}
      </Button>
    </form>
  );
}
