import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AREA_LEVEL_LABEL_CS, AREA_LEVELS, AREAS, levelRank } from "@/assessment/areas";
import { recommendCourses, type Course } from "@/assessment/courses";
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
import { scoreAreas, scoreAreasDetailed, type AreaDetails, type AreaScores } from "@/assessment/scoring";
import type { Role } from "@/assessment/test-types";
import type { AreaLevel } from "@/assessment/types";
import { ButtonLink, Heading, Lead, Screen } from "@/components/ui";
import { SupportContacts } from "@/components/support-contacts";
import { TopBar } from "@/components/top-bar";
import { prisma } from "@/lib/prisma";
import { requireStep } from "@/lib/session";

// Step 5: the employee's own result. Order: a warm headline, what they just did (adaptive test,
// DigComp 3.0), what went well, an overview of the 5 areas, then per area every task with its
// outcome, a tip where it was not fully solved and one next step, then up to 3 courses.
// Content and tone rules: src/assessment/result-feedback.ts. Only the employee sees this page;
// admin sees aggregates only.

export const metadata: Metadata = { title: "Výsledek · Myška" };

async function Results() {
  const participant = await requireStep("results");
  const [latest, previous] = participant.finishedAttempts;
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
      <WhatYouDid feedback={feedback} />
      <Strengths strengths={feedback.strengths} />
      <section className="mt-14" aria-labelledby="overview-heading">
        <h2 id="overview-heading" className="text-2xl font-semibold tracking-tight">
          Vaše oblasti
        </h2>
        <p className="mt-2 text-lg text-ink-muted">Klikněte na oblast a uvidíte, jak vám šly jednotlivé úkoly.</p>
        <AreaList details={details} before={before} />
      </section>
      <section className="mt-14" aria-labelledby="detail-heading">
        <h2 id="detail-heading" className="text-2xl font-semibold tracking-tight">
          Úkol po úkolu
        </h2>
        <p className="mt-2 text-lg text-ink-muted">U každé oblasti najdete, co šlo, a jeden malý další krok.</p>
        <div className="mt-6 space-y-6">
          {feedback.areas.map((a) => (
            <AreaDetail key={a.area} area={a} />
          ))}
        </div>
      </section>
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

function AreaList({ details, before }: { details: AreaDetails; before?: AreaScores }) {
  return (
    <ul className="mt-6 divide-y divide-line rounded-3xl border border-line bg-surface">
      {AREAS.map(({ id, nameCs }) => {
        const level = details[id]?.level;
        const indicative = details[id]?.confidence === "low";
        const improved = level && before?.[id] && levelRank(level) > levelRank(before[id]);
        return (
          <li key={id}>
            <a
              href={level ? `#oblast-${id}` : undefined}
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
        Na tomhle můžete stavět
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

function AreaDetail({ area }: { area: AreaFeedback }) {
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
      <ul className="mt-5 space-y-4">
        {area.tasks.map((t) => (
          <TaskRow key={t.taskId + t.level} task={t} />
        ))}
      </ul>
      <p className="mt-5 rounded-2xl bg-accent-soft px-5 py-4 text-lg">
        <span className="font-semibold">Další krok: </span>
        {area.nextCs}
      </p>
    </article>
  );
}

function TaskRow({ task }: { task: TaskFeedback }) {
  return (
    <li className="flex items-start gap-3">
      <StatusIcon status={task.status} />
      <div className="min-w-0">
        <p className="text-lg">
          {task.situationCs}
          <span className="block text-base text-ink-muted">
            <span className="font-medium text-ink">{TASK_STATUS_CS[task.status]}</span>
            {" · "}
            {TASK_LEVEL_CS[task.level] ?? "úkol"}
          </span>
        </p>
        {task.tipCs && (
          <p className="mt-2 rounded-xl bg-canvas px-4 py-3 text-base">
            <span className="font-semibold">Jak na to: </span>
            {task.tipCs}
          </p>
        )}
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

export default function ResultsPage() {
  return (
    <>
      <TopBar />
      <Screen>
        <Suspense>
          <Results />
        </Suspense>
      </Screen>
    </>
  );
}
