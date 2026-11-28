import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AREA_LEVEL_LABEL_CS, AREA_LEVELS, AREAS, levelRank } from "@/assessment/areas";
import { recommendCourses, type Course } from "@/assessment/courses";
import { scoreAreas, scoreAreasDetailed, type AreaDetails, type AreaScores } from "@/assessment/scoring";
import type { AreaLevel } from "@/assessment/types";
import { ButtonLink, Heading, Lead, Screen } from "@/components/ui";
import { TopBar } from "@/components/top-bar";
import { prisma } from "@/lib/prisma";
import { requireStep } from "@/lib/session";

// Step 5: the employee's own result (5 areas, plain Czech) and up to 3 courses.
// Only the employee sees this page; admin sees aggregates only.

export const metadata: Metadata = { title: "Výsledek · Myška" };

async function Results() {
  const participant = await requireStep("results");
  const [latest, previous] = participant.finishedAttempts;
  const answersOf = (attemptId: string) =>
    prisma.answer.findMany({
      where: { attemptId },
      orderBy: { seq: "asc" },
      select: { seq: true, area: true, level: true, outcome: true },
    });

  const latestAnswers = await answersOf(latest.id);
  const details = scoreAreasDetailed(latestAnswers);
  const scores = scoreAreas(latestAnswers);
  const before = previous ? scoreAreas(await answersOf(previous.id)) : undefined;
  const courses = recommendCourses(scores);

  return (
    <>
      <Heading>Hotovo. Děkujeme.</Heading>
      <Lead>Takhle jste na tom v pěti oblastech.</Lead>
      <AreaList details={details} before={before} />
      <Courses courses={courses} />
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
    <ul className="mt-8 divide-y divide-line rounded-3xl border border-line bg-surface">
      {AREAS.map(({ id, nameCs }) => {
        const level = details[id]?.level;
        const indicative = details[id]?.confidence === "low";
        const improved = level && before?.[id] && levelRank(level) > levelRank(before[id]);
        return (
          <li key={id} className="flex flex-col gap-3 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-lg font-semibold">{nameCs}</p>
              <p className="text-base text-ink-muted">
                {level ? AREA_LEVEL_LABEL_CS[level] : "Tentokrát jsme neměřili"}
                {indicative && <span className="ml-2">· orientační výsledek</span>}
                {improved && <span className="ml-2 font-medium text-ok">· zlepšení od minula</span>}
              </p>
            </div>
            {level && <Meter level={level} />}
          </li>
        );
      })}
    </ul>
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
