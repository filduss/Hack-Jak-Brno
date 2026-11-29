// Admin: the questionnaire after the test, for an ended round. Aggregates only, plus the list of
// people who signed up as IT mentors themselves (the one place a name appears, on purpose).
import { FOLLOWUP_BANDS, type FollowupBand } from "@/assessment/followup";
import { Card } from "@/components/ui";
import { MIN_GROUP_SIZE } from "@/lib/config";
import type { ChangeFeeling } from "@/lib/followup-input";
import { roundFeedback, roundMentors } from "@/lib/round-results";
import { removeMentor } from "./actions";
import { ConfirmAction } from "./forms";
import { FoldSection, More } from "./fold";
import { countCs, Stat, StatRow } from "./parts";

const FEELING_LABEL: Record<ChangeFeeling, string> = {
  looking_forward: "Těší se",
  calm: "Jsou v klidu",
  some_worries: "Mají trochu obavy",
  big_worries: "Mají velké obavy",
  unsure: "Zatím nevědí",
};

const BAND_LABEL: Record<FollowupBand, string> = {
  support: "Otázka na změnu a podpora",
  middle: "Jen společné otázky",
  share: "Nabídka role IT mentora",
};

const pct = (n: number, of: number) => Math.round((n / of) * 100);

/** A labelled share bar. The number is written out, so the bar is only a visual aid. */
function ShareRow({ label, count, total }: { label: string; count: number; total: number }) {
  const p = pct(count, total);
  return (
    // Phones: label on its own line, bar and share under it. From `sm`: one row.
    <li className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-5 py-3 sm:grid-cols-[minmax(8rem,12rem)_1fr_auto] sm:gap-4">
      <span className="col-span-2 text-base sm:col-span-1">{label}</span>
      <span aria-hidden className="h-2.5 rounded-full bg-line">
        <span className="block h-full rounded-full bg-accent" style={{ width: `${p}%` }} />
      </span>
      <span className="text-base text-ink-muted tabular-nums">{p} %</span>
    </li>
  );
}

const SHOWN_COMMENTS = 3;

export async function FollowupResults({ roundId }: { roundId: string }) {
  const [feedback, mentors] = await Promise.all([roundFeedback(roundId), roundMentors(roundId)]);
  // Never the real count while suppressed: a small number would single people out.
  const feedbackTeaser = feedback.suppressed
    ? `Méně než ${MIN_GROUP_SIZE} odpovědí, skryto`
    : `${countCs(feedback.responses, ["dotazník", "dotazníky", "dotazníků"])}${
        feedback.ratings ? ` · průměr ${feedback.ratings.average.toLocaleString("cs")} z 5` : ""
      }`;
  const comments = feedback.suppressed ? [] : feedback.comments;
  const firstComments = comments.slice(0, SHOWN_COMMENTS);
  const moreComments = comments.slice(SHOWN_COMMENTS);
  const commentCard = (c: string, i: number) => (
    <li key={i} className="rounded-2xl border border-line bg-surface px-5 py-4 text-base whitespace-pre-line text-ink">
      {c}
    </li>
  );
  return (
    <>
      <FoldSection id="zpetna-vazba" title="Zpětná vazba k posouzení" teaser={feedbackTeaser}>
        <p className="mt-2 text-base text-ink-muted">
          Z krátkého nepovinného dotazníku na konci. Odpovědi nejsou propojené s výsledky ani s pracovištěm. Dotazník
          je společný pro počítač i telefon.
        </p>
        {feedback.suppressed ? (
          <Card className="mt-6">
            <p className="text-lg">Dotazník vyplnilo méně než {MIN_GROUP_SIZE} lidí.</p>
            <p className="mt-1 text-base text-ink-muted">Kvůli ochraně soukromí odpovědi neukazujeme.</p>
          </Card>
        ) : (
          <>
            <StatRow>
              <Stat label="Vyplněné dotazníky" value={feedback.responses} />
              <Stat
                label="Průměrné hodnocení"
                value={feedback.ratings ? `${feedback.ratings.average.toLocaleString("cs")} z 5` : "–"}
                note={
                  feedback.ratings
                    ? `${feedback.ratings.count} hodnocení hvězdičkami`
                    : `méně než ${MIN_GROUP_SIZE} hodnocení`
                }
              />
            </StatRow>

            {feedback.ratings && (
              <ul
                className="mt-6 divide-y divide-line rounded-3xl border border-line bg-surface"
                aria-label="Hodnocení hvězdičkami"
              >
                {([5, 4, 3, 2, 1] as const).map((n) => (
                  <ShareRow
                    key={n}
                    label={`${n} z 5`}
                    count={feedback.ratings!.perStar[n]}
                    total={feedback.ratings!.count}
                  />
                ))}
              </ul>
            )}

            <h3 className="mt-8 text-xl font-semibold">Jaké otázky lidé dostali</h3>
            <More>
              <p>
                Otázky na konci se řídí výsledkem: komu úlohy šly hůř, dostal otázku na změnu a nabídku podpory, komu
                šly dobře, dostal nabídku role IT mentora. Ostatní jen společné otázky.
              </p>
            </More>
            <ul className="mt-3 divide-y divide-line rounded-3xl border border-line bg-surface">
              {FOLLOWUP_BANDS.map((b) => (
                <ShareRow key={b} label={BAND_LABEL[b]} count={feedback.bands[b]} total={feedback.responses} />
              ))}
            </ul>

            <h3 className="mt-8 text-xl font-semibold">Jak vidí nový systém ti, komu by pomohla podpora</h3>
            <More>
              <p>Ptáme se jen lidí, kterým úlohy šly hůř, a jen na to, co sami odpoví. Odpověď je nepovinná.</p>
            </More>
            {feedback.feelings ? (
              <ul className="mt-3 divide-y divide-line rounded-3xl border border-line bg-surface">
                {(Object.keys(FEELING_LABEL) as ChangeFeeling[]).map((f) => (
                  <ShareRow
                    key={f}
                    label={FEELING_LABEL[f]}
                    count={feedback.feelings!.per[f]}
                    total={feedback.feelings!.count}
                  />
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-base">Odpovědělo méně než {MIN_GROUP_SIZE} lidí, proto je neukazujeme.</p>
            )}

            <h3 className="mt-8 text-xl font-semibold">Vzkazy</h3>
            {feedback.comments.length > 0 ? (
              <>
                <ul className="mt-4 space-y-3">{firstComments.map(commentCard)}</ul>
                {moreComments.length > 0 && (
                  <More label={`Další vzkazy (${moreComments.length})`} bodyClassName="text-ink">
                    <ul className="space-y-3">{moreComments.map(commentCard)}</ul>
                  </More>
                )}
              </>
            ) : (
              <p className="mt-4 text-base text-ink-muted">Nikdo nic nenapsal.</p>
            )}
          </>
        )}
      </FoldSection>

      <FoldSection
        id="mentori"
        title="Zájemci o roli IT mentora"
        teaser={mentors.length > 0 ? countCs(mentors.length, ["člověk", "lidé", "lidí"]) : "Nikdo se nepřihlásil"}
      >
        <p className="mt-2 text-base text-ink-muted">
          Lidé, kteří se sami přihlásili, že chtějí kolegům pomáhat s novým systémem.
        </p>
        <More>
          <p>
            Jméno a případně kontakt zadali dobrovolně se souhlasem a není propojené s jejich výsledky. U „Ověřeno
            účtem Microsoft“ se přihlásili pracovním účtem, takže jméno a e-mail jsou z účtu, ne napsané ručně. Když
            někdo souhlas odvolá, odeberte ho.
          </p>
        </More>
        {mentors.length > 0 ? (
          <ul className="mt-4 divide-y divide-line rounded-3xl border border-line bg-surface">
            {mentors.map((m) => (
              <li key={m.id} className="flex flex-col gap-3 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
                <span>
                  <span className="block text-lg font-medium">{m.name}</span>
                  <span className="block text-base text-ink-muted">
                    {m.workplace}
                    {m.viaMicrosoft && " · Ověřeno účtem Microsoft"}
                  </span>
                  {m.contact && (
                    <a
                      href={m.contact.includes("@") ? `mailto:${m.contact}` : `tel:${m.contact.replace(/[^\d+]/g, "")}`}
                      className="inline-flex min-h-11 items-center text-base font-medium text-accent underline underline-offset-4"
                    >
                      {m.contact}
                    </a>
                  )}
                </span>
                <div className="no-print">
                  <ConfirmAction
                    action={removeMentor}
                    id={m.id}
                    label="Odebrat"
                    question={`Odebrat ${m.name} ze seznamu mentorů? Jméno i kontakt se smažou a nejde to vrátit.`}
                    confirmLabel="Odebrat"
                  />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-base text-ink-muted">V tomto průzkumu se nikdo nepřihlásil.</p>
        )}
      </FoldSection>
    </>
  );
}
