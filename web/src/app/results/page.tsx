import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AREA_LEVEL_LABEL_CS, AREA_LEVELS, AREAS, levelRank } from "@/assessment/areas";
import { recommendCourses, type Course } from "@/assessment/courses";
import { areaReasonCs, RULES_CS, stepNoteCs } from "@/assessment/result-detail";
import {
  buildResultFeedback,
  TASK_LEVEL_CS,
  TASK_STATUS_CS,
  type AreaFeedback,
  type ResultFeedback,
  type TaskFeedback,
  type TaskStatus,
  type Tone,
} from "@/assessment/result-feedback";
import { scoreAreas, scoreAreasDetailed, type AreaDetail as AreaScore, type AreaDetails, type AreaScores } from "@/assessment/scoring";
import { catalogueEntry } from "@/assessment/tests/catalogue";
import type { Role } from "@/assessment/test-types";
import type { AreaLevel } from "@/assessment/types";
import { ButtonLink, Heading, Lead, Screen } from "@/components/ui";
import { DigCompWheel } from "@/components/digcomp-wheel";
import { SupportContacts } from "@/components/support-contacts";
import { TopBar } from "@/components/top-bar";
import { prisma } from "@/lib/prisma";
import { requireStep } from "@/lib/session";
import { DetailAvailability, TaskBreakdown } from "./task-breakdown";

// Step 5: the employee's own result, in two views (decision note:
// docs/notes/2026-11-28-1448-honza-quick-and-detailed-results.md):
// - Stručně (default): what went well, up to 3 next steps with a tip, the 5 areas, courses.
// - Podrobně (?zobrazeni=podrobne): the measuring rules, then per area every task in the order
//   shown with what the person did (from this tab's memory only), how it was scored, what came
//   next, and why the area got its level.
// Content and tone rules: src/assessment/result-feedback.ts and result-detail.ts. Only the
// employee sees this page; admin sees aggregates only.

export const metadata: Metadata = { title: "Výsledek · Myška" };

type View = "quick" | "detailed";
const DETAILED_HREF = "/results?zobrazeni=podrobne";

type SearchParams = Promise<{ zobrazeni?: string }>;

async function Results({ searchParams }: { searchParams: SearchParams }) {
  const participant = await requireStep("results");
  const view: View = (await searchParams).zobrazeni === "podrobne" ? "detailed" : "quick";
  const [latest] = participant.finishedAttempts;
  const previous = participant.finishedAttempts.slice(1).find((a) => a.device === latest.device);
  const answersOf = (attemptId: string) =>
    prisma.answer.findMany({
      where: { attemptId },
      orderBy: { seq: "asc" },
      select: {
        seq: true,
        taskId: true,
        area: true,
        level: true,
        outcome: true,
      },
    });

  const latestAnswers = await answersOf(latest.id);
  const details = scoreAreasDetailed(latestAnswers);
  const scores = scoreAreas(latestAnswers);
  const before = previous ? scoreAreas(await answersOf(previous.id)) : undefined;
  const courses = recommendCourses(scores);
  const feedback = buildResultFeedback(latestAnswers, details, (latest.role as Role | null) ?? null);

  return (
    <>
      <Heading>{HEADLINE[feedback.tone]}</Heading>
      <Lead>{LEAD[feedback.tone]}</Lead>
      <ViewSwitch view={view} />
      {view === "quick" ? (
        <>
          <section
            aria-labelledby="profile-heading"
            className="mt-8 rounded-3xl border border-line bg-surface px-5 py-6 break-inside-avoid sm:px-6"
          >
            <h2 id="profile-heading" className="text-xl font-semibold">
              Váš profil podle DigComp 3.0
            </h2>
            <p className="mt-1 text-base text-ink-muted">Kliknutím na oblast přejdete k podrobnému rozboru.</p>
            <DigCompWheel details={details} before={before} hrefBase={DETAILED_HREF} />
          </section>
          <Strengths strengths={feedback.strengths} />
          <NextSteps tasks={feedback.growth} />
          <section className="mt-14" aria-labelledby="overview-heading">
            <h2 id="overview-heading" className="text-2xl font-semibold tracking-tight">
              Vaše oblasti
            </h2>
            <p className="mt-2 text-lg text-ink-muted">Klikněte na oblast a uvidíte podrobný rozbor jejích úkolů.</p>
            <AreaList details={details} before={before} hrefBase={DETAILED_HREF} />
            <Link
              href={DETAILED_HREF}
              className="mt-5 inline-flex min-h-11 items-center text-lg font-medium text-accent underline-offset-4 hover:underline"
            >
              Podrobně: co jste v každém úkolu udělali a jak se to hodnotilo
            </Link>
          </section>
        </>
      ) : (
        <>
          <WhatYouDid feedback={feedback} />
          <HowMeasured keys={feedback.areas.flatMap((a) => a.tasks)} />
          <section className="mt-14" aria-labelledby="overview-heading">
            <h2 id="overview-heading" className="text-2xl font-semibold tracking-tight">
              Vaše oblasti
            </h2>
            <div className="mt-6 rounded-3xl border border-line bg-surface px-5 py-6 break-inside-avoid sm:px-6">
              <DigCompWheel details={details} before={before} hrefBase="" />
            </div>
            <AreaList details={details} before={before} hrefBase="" />
          </section>
          <section className="mt-14" aria-labelledby="detail-heading">
            <h2 id="detail-heading" className="text-2xl font-semibold tracking-tight">
              Úkol po úkolu
            </h2>
            <p className="mt-2 text-lg text-ink-muted">
              V pořadí, jak přišly. U každého úkolu najdete, co se povedlo, jak se to hodnotilo a jak na to příště.
            </p>
            <div className="mt-6 space-y-6">
              {feedback.areas.map((a) => (
                <AreaDetail key={a.area} area={a} score={details[a.area]} />
              ))}
            </div>
          </section>
        </>
      )}
      <Courses courses={courses} />
      <Support />
      {participant.roundOpen && (
        <ButtonLink href="/check" variant="quiet" className="mt-8">
          Projít posouzení znovu
        </ButtonLink>
      )}
      {/* Withdrawal must be as easy as giving consent (GDPR Art. 7(3)). Also after the round ends. */}
      <Link
        href="/delete"
        className="mt-10 inline-flex min-h-11 items-center self-start text-base font-medium text-ink-muted underline underline-offset-4 hover:text-ink"
      >
        Smazat mé odpovědi
      </Link>
    </>
  );
}

/** Two views of the same result. Links, not tabs: each view has its own address and works without JS. */
function ViewSwitch({ view }: { view: View }) {
  const item = (active: boolean) =>
    `flex min-h-14 items-center justify-center rounded-xl px-4 text-lg transition-colors ${
      active ? "bg-surface font-semibold text-ink shadow-sm" : "font-medium text-ink-muted hover:text-ink"
    }`;
  return (
    <nav aria-label="Zobrazení výsledku" className="mt-8 grid grid-cols-2 gap-1 rounded-2xl border border-line bg-canvas p-1">
      <Link href="/results" aria-current={view === "quick" ? "page" : undefined} className={item(view === "quick")}>
        Stručně
      </Link>
      <Link href={DETAILED_HREF} aria-current={view === "detailed" ? "page" : undefined} className={item(view === "detailed")}>
        Podrobně
      </Link>
    </nav>
  );
}

/** Quick view: the easiest tasks not yet solved, each with one tip. */
function NextSteps({ tasks }: { tasks: TaskFeedback[] }) {
  return (
    <section aria-labelledby="next-heading" className="mt-10">
      <h2 id="next-heading" className="text-2xl font-semibold tracking-tight">
        Kde je váš další krok
      </h2>
      {tasks.length > 0 ? (
        <ul className="mt-5 space-y-5">
          {tasks.map((t) => (
            <li key={t.seq} className="flex items-start gap-3">
              <StatusIcon status={t.status} />
              <div className="min-w-0">
                <p className="text-lg">
                  {t.situationCs}
                  <span className="block text-base text-ink-muted">
                    <span className="font-medium text-ink">{TASK_STATUS_CS[t.status]}</span>
                    {" · "}
                    {TASK_LEVEL_CS[t.level] ?? "úkol"}
                  </span>
                </p>
                {t.tipCs && (
                  <p className="mt-2 rounded-xl bg-canvas px-4 py-3 text-base">
                    <span className="font-semibold">Jak na to: </span>
                    {t.tipCs}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-lg">Všechny úkoly jste zvládli. Podívejte se do kurzů níže, kam můžete jít dál.</p>
      )}
    </section>
  );
}

/** Detailed view: the measuring rule in plain words, the same for everyone. */
function HowMeasured({ keys }: { keys: TaskFeedback[] }) {
  return (
    <section aria-labelledby="how-heading" className="mt-10 rounded-3xl border border-line bg-surface px-6 py-6">
      <h2 id="how-heading" className="text-xl font-semibold">
        Jak jsme měřili
      </h2>
      <ul className="mt-3 list-disc space-y-2 pl-6 text-lg">
        {RULES_CS.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
      <DetailAvailability keys={keys.map((t) => ({ seq: t.seq, testId: t.taskId, outcome: t.outcome }))} />
    </section>
  );
}

function AreaList({ details, before, hrefBase }: { details: AreaDetails; before?: AreaScores; hrefBase: string }) {
  return (
    <ul className="mt-6 divide-y divide-line rounded-3xl border border-line bg-surface">
      {AREAS.map(({ id, nameCs }) => {
        const level = details[id]?.level;
        const indicative = details[id]?.confidence === "low";
        const improved = level && before?.[id] && levelRank(level) > levelRank(before[id]);
        return (
          <li key={id}>
            <a
              href={level ? `${hrefBase}#oblast-${id}` : undefined}
              className="flex flex-col gap-3 px-6 py-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="text-lg font-semibold">{nameCs}</p>
                <p className="text-base text-ink-muted">
                  {level ? AREA_LEVEL_LABEL_CS[level] : "Tentokrát jsme neměřili"}
                  {indicative && <span className="ml-2">· orientační výsledek</span>}
                  {improved && <span className="ml-2 font-medium text-ok">· zlepšení od minula</span>}
                </p>
              </div>
              {level && <Meter level={level} />}
            </a>
          </li>
        );
      })}
    </ul>
  );
}

const HEADLINE: Record<Tone, string> = {
  first_steps: "Hotovo. Zvládli jste to.",
  good_base: "Hotovo. Děkujeme.",
  strong: "Hotovo. Vede se vám výborně.",
};

const LEAD: Record<Tone, string> = {
  first_steps: "Udělali jste důležitý první krok. Teď víte, kde začít, a na nic z toho nejste sami.",
  good_base: "Máte na čem stavět. Ukážeme vám, co vám jde a kam dál.",
  strong: "S počítačem si rozumíte. Vaše zkušenost se může hodit i kolegům.",
};

/** Explains what the person just completed, and why almost everyone meets a task they do not finish. */
function WhatYouDid({ feedback }: { feedback: ResultFeedback }) {
  return (
    <section aria-labelledby="what-heading" className="mt-8 rounded-3xl bg-accent-soft px-6 py-6">
      <h2 id="what-heading" className="text-xl font-semibold">
        Co jste právě udělali
      </h2>
      <p className="mt-2 text-lg">
        Prošli jste {situations(feedback.taskCount)} z nemocničního dne. Patří do pěti oblastí evropského rámce
        digitálních dovedností DigComp&nbsp;3.0.
      </p>
      <p className="mt-3 text-lg">
        Úkoly se vám přizpůsobovaly: když se dařilo, přišel těžší. Proto téměř každý dojde k úkolu, který nedokončí. Tak
        to má být. Právě tam je váš další krok.
      </p>
      <p className="mt-3 text-base text-ink-muted">Výsledek vidíte jen vy. Nikdo ho neuvidí pod vaším jménem.</p>
    </section>
  );
}

function situations(n: number): string {
  if (n === 1) return "1 situaci";
  if (n >= 2 && n <= 4) return `${n} situace`;
  return `${n} situací`;
}

function Strengths({ strengths }: { strengths: TaskFeedback[] }) {
  return (
    <section aria-labelledby="strengths-heading" className="mt-10">
      <h2 id="strengths-heading" className="text-2xl font-semibold tracking-tight">
        Co se vám povedlo
      </h2>
      {strengths.length > 0 ? (
        <ul className="mt-5 space-y-3">
          {strengths.map((t) => (
            <li key={t.taskId} className="flex items-start gap-3 text-lg">
              <StatusIcon status="solved" />
              <span>
                {t.situationCs}
                {t.competenceCs && <span className="block text-base text-ink-muted">{t.competenceCs}</span>}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-lg">
          Došli jste až na konec, a to se počítá. Hodně lidí se k počítači bojí vůbec sednout. U každé oblasti níže
          najdete jeden malý první krok.
        </p>
      )}
    </section>
  );
}

function AreaDetail({ area, score }: { area: AreaFeedback; score?: AreaScore }) {
  return (
    <article
      id={`oblast-${area.area}`}
      aria-labelledby={`oblast-${area.area}-heading`}
      className="scroll-mt-6 rounded-3xl border border-line bg-surface px-6 py-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 id={`oblast-${area.area}-heading`} className="text-xl font-semibold">
            {area.nameCs}
          </h3>
          <p className="text-base text-ink-muted">{area.aboutCs}</p>
        </div>
        <Meter level={area.level} />
      </div>
      <p className="mt-4 text-lg">
        <span className="font-semibold">{AREA_LEVEL_LABEL_CS[area.level]}.</span> {area.meaningCs}
      </p>
      <ol className="mt-5 space-y-5">
        {area.tasks.map((t, i) => (
          <TaskRow key={t.seq} task={t} index={i + 1} noteCs={stepNoteCs(area.tasks, i)} />
        ))}
      </ol>
      <div className="mt-5 rounded-2xl border border-line px-5 py-4">
        <p className="text-base font-semibold">Proč tato úroveň</p>
        <p className="mt-1 text-lg">{areaReasonCs(area.tasks, area.level, score?.confidence)}</p>
      </div>
      <p className="mt-4 rounded-2xl bg-accent-soft px-5 py-4 text-lg">
        <span className="font-semibold">Další krok: </span>
        {area.nextCs}
      </p>
    </article>
  );
}

function TaskRow({ task, index, noteCs }: { task: TaskFeedback; index: number; noteCs: string }) {
  const competence = catalogueEntry(task.taskId)?.competence;
  return (
    <li className="flex items-start gap-3 border-t border-line pt-5 first:border-t-0 first:pt-0">
      <StatusIcon status={task.status} />
      <div className="min-w-0 flex-1">
        <p className="text-lg">
          <span className="text-ink-muted">{index}. </span>
          {task.situationCs}
          <span className="block text-base text-ink-muted">
            <span className="font-medium text-ink">{TASK_STATUS_CS[task.status]}</span>
            {" · "}
            {TASK_LEVEL_CS[task.level] ?? "úkol"}
            {competence && task.competenceCs && ` · DigComp ${competence} ${task.competenceCs}`}
          </span>
        </p>
        <TaskBreakdown seq={task.seq} testId={task.taskId} outcome={task.outcome} />
        {task.tipCs && (
          <p className="mt-3 rounded-xl bg-canvas px-4 py-3 text-base">
            <span className="font-semibold">Jak na to: </span>
            {task.tipCs}
          </p>
        )}
        <p className="mt-2 text-base text-ink-muted">{noteCs}</p>
      </div>
    </li>
  );
}

/** Shape and the text label carry the meaning, colour only supports it (WCAG 1.4.1). */
function StatusIcon({ status }: { status: TaskStatus }) {
  const common = "mt-0.5 size-7 shrink-0";
  if (status === "solved")
    return (
      <svg aria-hidden viewBox="0 0 28 28" className={`${common} text-ok`}>
        <circle cx="14" cy="14" r="13" fill="currentColor" />
        <path
          d="M8 14.5l4 4 8-9"
          fill="none"
          stroke="white"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  if (status === "partly")
    return (
      <svg aria-hidden viewBox="0 0 28 28" className={`${common} text-accent`}>
        <circle cx="14" cy="14" r="12" fill="none" stroke="currentColor" strokeWidth={2} />
        <path d="M14 2a12 12 0 0 1 0 24z" fill="currentColor" />
      </svg>
    );
  // "Ještě ne": an open circle with an upward arrow, growth rather than a cross.
  return (
    <svg aria-hidden viewBox="0 0 28 28" className={`${common} text-ink-muted`}>
      <circle cx="14" cy="14" r="12" fill="none" stroke="currentColor" strokeWidth={2} strokeDasharray="4 3" />
      <path
        d="M14 19V9m-4 4l4-4 4 4"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Confidential peer support (SPIS) and FN Brno contacts, for everyone: nothing is recorded when used. */
function Support() {
  return (
    <section aria-labelledby="support-heading" className="mt-14 rounded-3xl border border-line bg-surface px-6 py-6">
      <h2 id="support-heading" className="text-xl font-semibold">
        Na změnu nejste sami
      </h2>
      <p className="mt-2 mb-5 text-lg text-ink-muted">
        Nový systém se učí celá nemocnice najednou. Když vás něco tíží, můžete si o tom důvěrně promluvit s kolegy.
      </p>
      <SupportContacts />
    </section>
  );
}

/** Four steps (Basic … Highly advanced), filled up to the level. The text label carries the meaning too. */
function Meter({ level }: { level: AreaLevel }) {
  const steps = AREA_LEVELS.slice(1);
  const filled = levelRank(level);
  return (
    <div role="img" aria-label={`${filled} ze ${steps.length}`} className="flex gap-1.5">
      {steps.map((l, i) => (
        <span key={l} className={`h-2.5 w-10 rounded-full ${i < filled ? "bg-accent" : "bg-line"}`} />
      ))}
    </div>
  );
}

function Courses({ courses }: { courses: Course[] }) {
  return (
    <section className="mt-14">
      <h2 className="text-2xl font-semibold tracking-tight">Co dál</h2>
      {courses.length > 0 ? (
        <>
          <p className="mt-2 text-lg text-ink-muted">Krátké kurzy, které vám pomůžou nejvíc.</p>
          <ul className="mt-6 space-y-3">
            {courses.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/courses/${c.slug}`}
                  className="flex items-center justify-between gap-4 rounded-3xl border border-line bg-surface px-6 py-5 transition-colors hover:border-accent"
                >
                  <span>
                    <span className="block text-lg font-semibold">{c.titleCs}</span>
                    <span className="block text-base text-ink-muted">{c.minutes} minut</span>
                  </span>
                  <Chevron />
                </Link>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="mt-2 text-lg text-ink-muted">
          Ve všech oblastech jste pokročilí. Kurzy jsou tu, kdykoli budete chtít.
        </p>
      )}
      <Link
        href="/courses"
        className="mt-5 inline-block text-base font-medium text-accent underline-offset-4 hover:underline"
      >
        Všechny kurzy
      </Link>
    </section>
  );
}

function Chevron() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className="size-6 shrink-0 text-ink-muted"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function ResultsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <>
      <TopBar />
      <Screen>
        <Suspense>
          <Results searchParams={searchParams} />
        </Suspense>
      </Screen>
    </>
  );
}
