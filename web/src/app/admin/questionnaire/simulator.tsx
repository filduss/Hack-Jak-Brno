"use client";
// Admin preview of the questionnaire after the test. It renders the real FollowupForm in
// simulation mode: nothing is sent or stored. At the end it shows what the live form would have
// stored, worked out with the same parsing the server uses (parseFollowupInput, hasFeedback).
import { useState, type ReactNode } from "react";
import { FEELING_OPTIONS, FollowupForm, RATING_LABEL, type SimulatedAnswers } from "@/app/feedback/followup-form";
import type { FollowupBand } from "@/assessment/followup";
import { Button } from "@/components/ui";
import { MIN_GROUP_SIZE } from "@/lib/config";
import { hasFeedback, parseFollowupInput } from "@/lib/followup-input";

export type BandInfo = { band: FollowupBand; name: string; rule: string; questions: string[] };

const SAMPLE_WORKPLACE = "Ukázkové pracoviště";

export function QuestionnaireSimulator({ bands }: { bands: BandInfo[] }) {
  const [band, setBand] = useState<FollowupBand>(bands[0].band);
  const [run, setRun] = useState(0); // bumping it restarts the form from the first question
  const [done, setDone] = useState<SimulatedAnswers | null>(null);

  const selectedBand = bands.find((b) => b.band === band) ?? bands[0];

  function start(b: FollowupBand) {
    setBand(b);
    setDone(null);
    setRun((n) => n + 1);
  }

  return (
    <>
      <fieldset className="mt-6">
        <legend className="text-lg font-semibold">Vyberte skupinu, za kterou chcete dotazník projít</legend>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {bands.map((b) => {
            const selected = b.band === band;
            return (
              <label
                key={b.band}
                className={`flex cursor-pointer flex-col rounded-3xl border-2 px-5 py-4 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-accent ${
                  selected ? "border-accent bg-accent-soft" : "border-line bg-surface hover:border-line-strong"
                }`}
              >
                <input
                  type="radio"
                  name="band"
                  value={b.band}
                  checked={selected}
                  onChange={() => start(b.band)}
                  className="sr-only"
                />
                <span className="flex items-center gap-2 text-lg font-semibold">
                  <span aria-hidden className="w-5 text-accent">
                    {selected ? "✓" : ""}
                  </span>
                  {b.name}
                </span>
                <span className="mt-2 text-base text-ink-muted">{b.rule}</span>
              </label>
            );
          })}
        </div>
        <h3 className="mt-6 text-lg font-semibold">Otázky pro skupinu „{selectedBand.name}“</h3>
        <ol className="mt-2 grid gap-1 text-base">
          {selectedBand.questions.map((q, i) => (
            <li key={q}>
              {i + 1}. {q}
            </li>
          ))}
        </ol>
      </fieldset>

      <section aria-labelledby="sim-heading" className="mt-10">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="sim-heading" className="text-2xl font-semibold tracking-tight">
            Takhle to uvidí zaměstnanec
          </h2>
          <button
            type="button"
            onClick={() => start(band)}
            className="inline-flex min-h-11 items-center rounded-xl px-3 text-base font-medium text-accent hover:bg-accent-soft"
          >
            Začít znovu
          </button>
        </div>
        <p className="mt-2 text-base text-ink-muted">
          Simulace: nic se neodešle ani neuloží. Odkaz na SPIS se otevře doopravdy.
        </p>

        <div className="mt-4 rounded-3xl border-2 border-dashed border-line-strong bg-canvas px-4 py-6 sm:px-8 sm:py-10">
          <div className="mx-auto max-w-xl">
            {done ? (
              <Summary band={band} answers={done} onRestart={() => start(band)} />
            ) : (
              <FollowupForm key={`${band}-${run}`} band={band} workplaceName={SAMPLE_WORKPLACE} simulate={setDone} />
            )}
          </div>
        </div>
      </section>
    </>
  );
}

/** What the live form would have stored for these answers, mirroring submitFollowup. */
function Summary({
  band,
  answers,
  onRestart,
}: {
  band: FollowupBand;
  answers: SimulatedAnswers;
  onRestart: () => void;
}) {
  const input = parseFollowupInput(answers);
  const feedback = hasFeedback(input);
  const mentor = band === "share" && input.mentorConsent ? input.mentorName : null;
  const mentorContact = mentor ? input.mentorContact : null;
  const feeling = FEELING_OPTIONS.find((o) => o.value === input.changeFeeling)?.label;

  return (
    <div role="status">
      <h2 className="text-[2rem] leading-tight font-semibold tracking-tight">Konec dotazníku</h2>
      <p className="mt-3 text-lg text-ink-muted">Teď by následovaly výsledky. V ostrém provozu by se uložilo tohle:</p>

      <SummaryBlock title="Zpětná vazba" note="Bez vazby na osobu, její výsledky, pracoviště i čas.">
        {feedback ? (
          <dl className="grid gap-2">
            <Row
              label="Postoj k novému systému"
              value={band === "support" ? (feeling ?? "bez odpovědi") : "neptali jsme se"}
            />
            <Row
              label="Hodnocení"
              value={input.rating ? `${input.rating} z 5 · ${RATING_LABEL[input.rating]}` : "přeskočeno"}
            />
            <Row label="Vzkaz" value={input.comment ?? "bez vzkazu"} />
          </dl>
        ) : (
          <p className="text-base">Nic. Všechny otázky byly přeskočené, takže se neukládá ani prázdný řádek.</p>
        )}
      </SummaryBlock>

      {band === "share" && (
        <SummaryBlock title="Seznam IT mentorů" note="Jméno, pracoviště a nepovinný kontakt, bez vazby na výsledky.">
          <p className="text-base">
            {mentor
              ? [mentor, SAMPLE_WORKPLACE, mentorContact ?? "bez kontaktu"].join(" · ")
              : "Nic. Zaměstnanec se nepřihlásil."}
          </p>
        </SummaryBlock>
      )}

      {band === "support" && (
        <SummaryBlock title="Neukládá se" note="Je to citlivá informace a nepotřebujeme ji.">
          <p className="text-base">
            Zda si zaměstnanec zobrazil kontakt na SPIS ({answers.spisShown ? "zobrazil" : "nezobrazil"}).
          </p>
        </SummaryBlock>
      )}

      <p className="mt-6 text-base text-ink-muted">
        Vše uvidíte až po skončení průzkumu. Zpětnou vazbu jen souhrnně, když odpoví aspoň {MIN_GROUP_SIZE} lidí; seznam
        mentorů se jmény, protože se do něj lidé přihlásili sami.
      </p>
      <div className="mt-8 grid">
        <Button variant="secondary" onClick={onRestart}>
          Projít dotazník znovu
        </Button>
      </div>
    </div>
  );
}

function SummaryBlock({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <div className="mt-6 rounded-3xl border border-line bg-surface p-5">
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mt-1 mb-3 text-sm text-ink-muted">{note}</p>
      {children}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-0.5 sm:grid-cols-[13rem_1fr] sm:gap-4">
      <dt className="text-base text-ink-muted">{label}</dt>
      <dd className="text-base break-words whitespace-pre-line">{value}</dd>
    </div>
  );
}
