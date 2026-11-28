"use client";
// The questionnaire after the test: one question per screen, every one optional.
// Everything stays in this component until the last screen, then goes to the server once
// (submitFollowup). Leaving halfway stores nothing. The SPIS answer never leaves the browser.
//
// support band: how they see the change -> SPIS offer -> stars -> comment
// share band:   would they help colleagues -> (yes) IT mentor sign-up -> stars -> comment
//               The sign-up is typed by hand, or (with Entra configured) done by signing in with the Microsoft work
//               account: /mentor/login stores it right away and comes back here with ?mentor=… (mentorResult).
// middle band:  stars -> comment
//
// With `simulate` (the admin preview, /admin/questionnaire) nothing goes to the server: the
// answers are handed to the callback instead, so staff and management can try every path.
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useTransition, type ReactNode } from "react";
import { submitFollowup } from "@/app/actions";
import type { FollowupBand } from "@/assessment/followup";
import { Button, FormError, INPUT_CLASS } from "@/components/ui";
import { SupportContacts } from "@/components/support-contacts";
import {
  COMMENT_MAX_LENGTH,
  CONTACT_MAX_LENGTH,
  isValidContact,
  NAME_MAX_LENGTH,
  type ChangeFeeling,
} from "@/lib/followup-input";
import type { MentorResult } from "@/lib/mentor-signin";

type Step = "feeling" | "spis" | "share" | "mentor" | "rating" | "comment";

const FIRST_STEP: Record<FollowupBand, Step> = { support: "feeling", share: "share", middle: "rating" };

/** Back from the Microsoft sign-in: saved -> go on with the stars; otherwise back on the sign-up with a hint. */
const MENTOR_RESULT_STEP: Record<MentorResult, Step> = {
  ulozeno: "rating",
  "bez-pristupu": "mentor",
  nedokonceno: "mentor",
};
const MENTOR_RESULT_HINT: Partial<Record<MentorResult, string>> = {
  "bez-pristupu": "Váš pracovní účet zatím nemá k přihlášce přístup. Napište prosím jméno sami, nebo zvolte „Raději ne“.",
  nedokonceno: "Přihlášení účtem Microsoft se nedokončilo. Zkuste to znovu, nebo napište jméno sami.",
};

export const FEELING_OPTIONS: { value: ChangeFeeling; label: string }[] = [
  { value: "looking_forward", label: "Těším se na něj" },
  { value: "calm", label: "Jsem v klidu" },
  { value: "some_worries", label: "Mám trochu obavy" },
  { value: "big_worries", label: "Mám velké obavy" },
  { value: "unsure", label: "Zatím nevím" },
];

export const RATING_LABEL = ["", "Vůbec", "Moc ne", "Ujde to", "Líbilo", "Moc líbilo"];

/** What the form would send, plus the SPIS answer (in the real form it never leaves the browser). */
export type SimulatedAnswers = {
  changeFeeling: ChangeFeeling | null;
  rating: number | null;
  comment: string;
  mentorName: string | null;
  mentorContact: string | null;
  mentorConsent: boolean;
  spisShown: boolean;
};

export function FollowupForm({
  band,
  workplaceName,
  simulate,
  microsoftSignIn = false,
  mentorResult = null,
}: {
  band: FollowupBand;
  workplaceName: string;
  /** Offer "Přihlásit se účtem Microsoft" on the mentor step (share band, Entra configured). */
  microsoftSignIn?: boolean;
  /** Outcome of the Microsoft mentor sign-in when coming back from it. */
  mentorResult?: MentorResult | null;
  /** Admin preview: called at the end instead of saving; headings drop to h2 under the admin page's h1. */
  simulate?: (answers: SimulatedAnswers) => void;
}) {
  const router = useRouter();
  const [step, setStep] = useState<Step>(mentorResult ? MENTOR_RESULT_STEP[mentorResult] : FIRST_STEP[band]);
  const [feeling, setFeeling] = useState<ChangeFeeling | null>(null);
  const [showSpis, setShowSpis] = useState(false);
  const [mentorName, setMentorName] = useState("");
  const [mentorContact, setMentorContact] = useState("");
  const [mentorConsent, setMentorConsent] = useState(false);
  const [nameError, setNameError] = useState<string | undefined>(mentorResult ? MENTOR_RESULT_HINT[mentorResult] : undefined);
  const [rating, setRating] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string>();
  const [saving, startSaving] = useTransition();

  // Move focus to the new question so screen readers announce it.
  const heading = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    heading.current?.focus();
  }, [step]);

  function send(finalComment: string) {
    setError(undefined);
    if (simulate) {
      simulate({
        changeFeeling: feeling,
        rating,
        comment: finalComment,
        mentorName: band === "share" && mentorConsent ? mentorName : null,
        mentorContact: band === "share" && mentorConsent ? mentorContact : null,
        mentorConsent: band === "share" && mentorConsent,
        spisShown: showSpis,
      });
      return;
    }
    startSaving(async () => {
      try {
        const r = await submitFollowup({
          changeFeeling: feeling,
          rating,
          comment: finalComment,
          mentorName: band === "share" && mentorConsent ? mentorName : null,
          mentorContact: band === "share" && mentorConsent ? mentorContact : null,
          mentorConsent: band === "share" && mentorConsent,
        });
        if ("error" in r) setError(r.error);
        else router.replace(r.next);
      } catch {
        setError("Odpovědi se nepodařilo odeslat. Zkontrolujte připojení a zkuste to znovu.");
      }
    });
  }

  const Title = simulate ? "h2" : "h1";
  const title = (text: string) => (
    <Title ref={heading} tabIndex={-1} className="text-[2rem] leading-tight font-semibold tracking-tight focus:outline-none sm:text-[2.4rem]">
      {text}
    </Title>
  );

  switch (step) {
    case "feeling":
      return (
        <Question
          title={title("Jak se díváte na nový nemocniční systém?")}
          lead="Každý prožívá změny jinak. Všechny odpovědi jsou v pořádku."
          primary={
            <Button disabled={!feeling} onClick={() => setStep("spis")}>
              Pokračovat
            </Button>
          }
          quiet={
            <Button
              variant="quiet"
              onClick={() => {
                setFeeling(null);
                setStep("spis");
              }}
            >
              Nechci odpovídat
            </Button>
          }
        >
          <ChoiceCards
            legend="Jak se díváte na nový nemocniční systém?"
            options={FEELING_OPTIONS}
            value={feeling}
            onChange={setFeeling}
          />
        </Question>
      );

    case "spis":
      return (
        <Question
          title={title("Na změny nemusíte být sami")}
          lead="SPIS je důvěrná podpora od proškolených kolegů, peerů. Je pro každého, koho něco v práci tíží, i kvůli změnám. Nikdo se nedozví, že jste se ozvali."
          primary={
            showSpis ? (
              <Button onClick={() => setStep("rating")}>Pokračovat</Button>
            ) : (
              <Button onClick={() => setShowSpis(true)}>Ano, ukažte mi kontakt</Button>
            )
          }
          quiet={
            showSpis ? undefined : (
              <Button variant="quiet" onClick={() => setStep("rating")}>
                Teď ne, děkuji
              </Button>
            )
          }
        >
          {showSpis ? (
            <div className="mt-8 rounded-3xl border border-line bg-canvas p-6" role="status">
              <p className="mb-3 text-lg font-semibold">SPIS – psychosociální podpora</p>
              <SupportContacts />
            </div>
          ) : (
            <p className="mt-8 text-lg">Chcete vědět, jak SPIS kontaktovat?</p>
          )}
        </Question>
      );

    case "share":
      return (
        <Question
          title={title("Chtěli byste pomáhat kolegům?")}
          lead="S digitálními úkoly si poradíte dobře. Až přijde nový systém, kolegům se bude hodit někdo blízko, kdo poradí."
          primary={<Button onClick={() => setStep("mentor")}>Ano, chci pomáhat</Button>}
          quiet={
            <Button variant="quiet" onClick={() => setStep("rating")}>
              Teď ne, děkuji
            </Button>
          }
        />
      );

    case "mentor":
      return (
        <Question
          title={title("Přidejte se ke skupině IT mentorů")}
          lead="Nechte nám své jméno a projektový tým nového systému se vám ozve. Je to dobrovolné."
          primary={
            <Button
              onClick={() => {
                if (!mentorName.trim()) {
                  setNameError("Napište prosím své jméno, nebo zvolte „Raději ne“.");
                  return;
                }
                if (mentorContact.trim() && !isValidContact(mentorContact)) {
                  setNameError("Napište e-mail, nebo telefonní číslo. Kontakt můžete také nechat prázdný.");
                  return;
                }
                if (!mentorConsent) {
                  setNameError("Zaškrtněte prosím souhlas s uložením údajů, nebo zvolte „Raději ne“.");
                  return;
                }
                setStep("rating");
              }}
            >
              Přidat se
            </Button>
          }
          quiet={
            <Button
              variant="quiet"
              onClick={() => {
                setMentorName("");
                setMentorContact("");
                setMentorConsent(false);
                setNameError(undefined);
                setStep("rating");
              }}
            >
              Raději ne
            </Button>
          }
        >
          <MentorFields
            name={mentorName}
            onName={(v) => {
              setMentorName(v);
              setNameError(undefined);
            }}
            contact={mentorContact}
            onContact={(v) => {
              setMentorContact(v);
              setNameError(undefined);
            }}
            consent={mentorConsent}
            onConsent={(v) => {
              setMentorConsent(v);
              setNameError(undefined);
            }}
            error={nameError}
            workplaceName={workplaceName}
            onMicrosoft={
              microsoftSignIn && !simulate
                ? () => {
                    if (!mentorConsent) {
                      setNameError("Zaškrtněte prosím nejdřív souhlas s uložením údajů.");
                      return;
                    }
                    // A full page load on purpose: /mentor/login is a route handler that redirects to Microsoft.
                    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
                    window.location.assign("/mentor/login?souhlas=ano");
                  }
                : undefined
            }
          />
        </Question>
      );

    case "rating":
      return (
        <Question
          title={title("Jak se vám posouzení líbilo?")}
          lead="Pomůže nám ho vylepšit."
          primary={
            <Button disabled={!rating} onClick={() => setStep("comment")}>
              Pokračovat
            </Button>
          }
          quiet={
            <Button
              variant="quiet"
              onClick={() => {
                setRating(null);
                setStep("comment");
              }}
            >
              Přeskočit
            </Button>
          }
        >
          {mentorResult === "ulozeno" && (
            <p role="status" className="mt-8 rounded-2xl bg-accent-soft px-5 py-4 text-lg">
              Děkujeme. Vaše přihláška do skupiny IT mentorů je uložená, jméno a e-mail jsme převzali z pracovního účtu.
            </p>
          )}
          <Stars value={rating} onChange={setRating} />
        </Question>
      );

    case "comment":
      return (
        <Question
          title={title("Chcete nám něco vzkázat?")}
          lead="Nepovinné. Co vám pomohlo, co ne, co byste potřebovali."
          primary={
            <Button disabled={saving} onClick={() => send(comment)}>
              {saving ? "Odesílám…" : "Odeslat"}
            </Button>
          }
          quiet={
            <Button variant="quiet" disabled={saving} onClick={() => send("")}>
              Přeskočit
            </Button>
          }
        >
          <CommentField value={comment} onChange={setComment} />
          <FormError>{error}</FormError>
        </Question>
      );
  }
}

/** One question screen: caption, heading, short line, content, one primary action and a quiet way past. */
function Question({
  title,
  lead,
  children,
  primary,
  quiet,
}: {
  title: ReactNode;
  lead: string;
  children?: ReactNode;
  primary: ReactNode;
  quiet?: ReactNode;
}) {
  return (
    <>
      <p className="mb-3 text-base font-medium text-ink-muted">Pár nepovinných otázek</p>
      {title}
      <p className="mt-3 text-lg text-ink-muted">{lead}</p>
      {children}
      <div className="mt-10 grid gap-3">
        {primary}
        {quiet}
      </div>
    </>
  );
}

/** Big single-choice cards on native radios: keyboard works, and the choice shows as a ✓ and a border, not colour alone. */
function ChoiceCards<T extends string>({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string;
  options: { value: T; label: string }[];
  value: T | null;
  onChange: (v: T) => void;
}) {
  const name = useId();
  return (
    <fieldset className="mt-8">
      <legend className="sr-only">{legend}</legend>
      <div className="grid gap-3">
        {options.map((o) => (
          <label
            key={o.value}
            className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border-2 px-5 text-lg font-semibold has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-accent ${
              value === o.value ? "border-accent bg-accent-soft" : "border-line-strong bg-surface hover:bg-canvas"
            }`}
          >
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="sr-only"
            />
            <span aria-hidden className="w-5 text-accent">
              {value === o.value ? "✓" : ""}
            </span>
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Five stars as a radio group (arrow keys work). The chosen value is also written out in words. */
function Stars({ value, onChange }: { value: number | null; onChange: (v: number) => void }) {
  const name = useId();
  return (
    <fieldset className="mt-8">
      <legend className="sr-only">Hodnocení od 1 do 5 hvězdiček</legend>
      <div className="flex gap-1 sm:gap-2">
        {[1, 2, 3, 4, 5].map((n) => {
          const filled = value !== null && n <= value;
          return (
            <label
              key={n}
              className="flex size-14 cursor-pointer items-center justify-center rounded-2xl hover:bg-accent-soft has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent sm:size-16"
            >
              <input
                type="radio"
                name={name}
                value={n}
                checked={value === n}
                onChange={() => onChange(n)}
                aria-label={`${n} z 5 · ${RATING_LABEL[n]}`}
                className="sr-only"
              />
              <svg aria-hidden viewBox="0 0 24 24" className="size-11 text-accent sm:size-12">
                <path
                  d="M12 2.8l2.8 5.7 6.3.9-4.6 4.4 1.1 6.2L12 17.1 6.4 20l1.1-6.2L2.9 9.4l6.3-.9z"
                  fill={filled ? "currentColor" : "none"}
                  stroke="currentColor"
                  strokeWidth={1.6}
                  strokeLinejoin="round"
                />
              </svg>
            </label>
          );
        })}
      </div>
      <p className="mt-3 min-h-7 text-lg text-ink-muted" aria-live="polite">
        {value ? `${value} z 5 · ${RATING_LABEL[value]}` : "1 = vůbec, 5 = moc"}
      </p>
    </fieldset>
  );
}

// The one place a name is stored, so it has its own unticked consent (GDPR Art. 6(1)(a), 7(2)),
// separate from the consent to take part. The server stores the name only when this is true.
function MentorFields({
  name,
  onName,
  contact,
  onContact,
  consent,
  onConsent,
  error,
  workplaceName,
  onMicrosoft,
}: {
  name: string;
  onName: (v: string) => void;
  contact: string;
  onContact: (v: string) => void;
  consent: boolean;
  onConsent: (v: boolean) => void;
  error?: string;
  workplaceName: string;
  /** Sign in with the Microsoft work account instead of typing; shown only when Entra is configured. */
  onMicrosoft?: () => void;
}) {
  const id = useId();
  const contactId = useId();
  const contactHint = useId();
  const consentId = useId();
  return (
    <div className="mt-8">
      <label htmlFor={id} className="text-lg font-medium">
        Jméno a příjmení
      </label>
      <input
        id={id}
        value={name}
        onChange={(e) => onName(e.target.value)}
        maxLength={NAME_MAX_LENGTH}
        autoComplete="name"
        aria-invalid={!!error}
        className={`${INPUT_CLASS} mt-2 min-h-14`}
      />
      <label htmlFor={contactId} className="mt-5 block text-lg font-medium">
        E-mail nebo telefon <span className="font-normal text-ink-muted">(nepovinné)</span>
      </label>
      <p id={contactHint} className="text-base text-ink-muted">
        Ozveme se vám rychleji. Stačí pracovní e-mail nebo klapka.
      </p>
      <input
        id={contactId}
        value={contact}
        onChange={(e) => onContact(e.target.value)}
        maxLength={CONTACT_MAX_LENGTH}
        autoComplete="off"
        inputMode="email"
        aria-describedby={contactHint}
        aria-invalid={!!error && !!contact.trim() && !isValidContact(contact)}
        className={`${INPUT_CLASS} mt-2 min-h-14`}
      />
      {workplaceName && <p className="mt-4 text-lg">Pracoviště: {workplaceName}</p>}
      <label
        htmlFor={consentId}
        className="mt-5 flex min-h-14 cursor-pointer items-start gap-4 rounded-2xl border border-line-strong bg-surface px-5 py-4"
      >
        <input
          id={consentId}
          type="checkbox"
          checked={consent}
          onChange={(e) => onConsent(e.target.checked)}
          className="mt-0.5 size-7 shrink-0 cursor-pointer accent-accent"
        />
        <span className="text-lg">
          Souhlasím, aby Fakultní nemocnice Brno uložila mé jméno, pracoviště a kontakt, pokud jsem ho vyplnil(a)
          nebo se přihlásím pracovním účtem Microsoft, a projektový tým mě kvůli mentorství kontaktoval.
        </span>
      </label>
      <FormError>{error}</FormError>
      {onMicrosoft && (
        <div className="mt-6 rounded-2xl border border-line bg-canvas px-5 py-5">
          <p className="text-lg font-medium">Nechcete psát? Přihlaste se pracovním účtem.</p>
          <p className="mt-1 mb-4 text-base text-ink-muted">
            Jméno a pracovní e-mail převezmeme z vašeho účtu Microsoft. Hned potom vás z účtu zase odhlásíme.
          </p>
          <Button variant="secondary" onClick={onMicrosoft}>
            Přihlásit se účtem Microsoft
          </Button>
        </div>
      )}
      <p className="mt-4 text-base text-ink-muted">
        Jméno a kontakt se uloží zvlášť, ne k vašim výsledkům. Uvidí je jen projektový tým nového systému. Souhlas
        můžete kdykoli odvolat u projektového týmu a údaje smažeme.
      </p>
    </div>
  );
}

function CommentField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const id = useId();
  const hint = useId();
  return (
    <div className="mt-8">
      <label htmlFor={id} className="sr-only">
        Váš vzkaz
      </label>
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        maxLength={COMMENT_MAX_LENGTH}
        rows={5}
        aria-describedby={hint}
        className={`${INPUT_CLASS} py-4`}
      />
      <p id={hint} className="mt-2 text-base text-ink-muted">
        Prosím nepište sem jména ani nic, podle čeho by šlo poznat vás nebo kolegy.
      </p>
    </div>
  );
}
