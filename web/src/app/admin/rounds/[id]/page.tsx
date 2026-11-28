import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Card, Heading, Lead } from "@/components/ui";
import { isAdmin } from "@/lib/admin";
import { MIN_GROUP_SIZE } from "@/lib/config";
import { buildFocus } from "@/lib/focus";
import { completedCount, listRounds, roundResults, roundSummary, type RoundRow } from "@/lib/round-results";
import { roundPdfFilenames } from "@/lib/pdf/filenames";
import { formatDay, formatPeriod, lastDay, STATUS_LABEL_CS, type RoundStatus } from "@/lib/rounds";
import { deleteRound, endRound } from "../../actions";
import { ConfirmAction } from "../../forms";
import { FocusSection } from "../../focus-parts";
import { FollowupResults } from "../../followup-parts";
import { RoundExportActions } from "./export-actions";
import {
  AdminFrame,
  AdminLogin,
  AreaMeters,
  NEED_SUPPORT_EXPLAINED,
  Section,
  Stat,
  StatRow,
  WorkplaceTable,
} from "../../parts";

// One survey round. Planned and running: the code and a count. Ended: the aggregated results,
// led by "Na co se zaměřit" (src/lib/focus.ts): DigComp-grounded priorities for management.

export const metadata: Metadata = { title: "Průzkum · Správa · Myška" };

type Round = RoundRow & { status: RoundStatus };

async function RoundTab({ params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return <AdminLogin />;
  const { id } = await params;
  const rounds = await listRounds();
  const round = rounds.find((r) => r.id === id);
  if (!round) notFound();

  // Older ended rounds, nearest first: the comparison for "minule".
  const older = rounds.filter((r) => r.status === "ended" && r.startDate < round.startDate);
  const done = await completedCount(round.id);

  return (
    <AdminFrame rounds={rounds} active={round.id}>
      <div className="mb-6 hidden items-center gap-3 border-b border-line pb-4 print:flex">
        {/* eslint-disable-next-line @next/next/no-img-element -- static print logo */}
        <img src="/myska.svg" alt="" width={36} height={36} />
        <div>
          <p className="text-sm font-semibold tracking-wide text-accent uppercase">
            Myška · Digitální připravenost na nový NIS · Fakultní nemocnice Brno
          </p>
          <p className="text-xs text-ink-muted">Pouze souhrnné výsledky (skupiny od {MIN_GROUP_SIZE} osob)</p>
        </div>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Heading>{round.name}</Heading>
          <Lead>
            {STATUS_LABEL_CS[round.status]} · {formatPeriod(round.startDate, round.endDate)}
            {round.endedAt && ` · ukončen ručně ${formatDay(lastDay(round))}`}
          </Lead>
        </div>
        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <RoundExportActions roundId={round.id} pdfFilename={roundPdfFilenames(round.name).utf8} />
          <Link
            href={`/admin/rounds/${round.id}/edit`}
            className="inline-flex min-h-11 items-center rounded-xl px-3 text-base font-medium text-accent hover:bg-accent-soft"
          >
            Upravit
          </Link>
        </div>
      </div>

      {round.status !== "ended" ? (
        <>
          <Card className="mt-8">
            <p className="text-base text-ink-muted">Kód pro zaměstnance</p>
            <p className="mt-1 text-4xl font-semibold tracking-[0.15em] break-all">{round.code}</p>
            <p className="mt-2 text-base text-ink-muted">
              {round.status === "planned"
                ? `Začne fungovat ${formatDay(round.startDate)}.`
                : `Funguje do ${formatDay(round.endDate)} včetně. Je stejný pro všechny.`}
            </p>
          </Card>
          {round.status === "running" && (
            <>
              <StatRow>
                <Stat label="Dokončená posouzení" value={done} note="zatím" />
              </StatRow>
              <p className="mt-6 text-base text-ink-muted">
                Výsledky se ukážou po skončení průzkumu, aby z průběžných čísel nešlo poznat jednotlivé lidi.
              </p>
              <div className="mt-6 print:hidden">
                <ConfirmAction
                  action={endRound}
                  id={round.id}
                  label="Ukončit průzkum teď"
                  question="Ukončit průzkum teď? Kód přestane fungovat a ukážou se výsledky. Nejde to vrátit."
                  confirmLabel="Ukončit průzkum"
                />
              </div>
            </>
          )}
        </>
      ) : (
        <>
          <EndedResults round={round} older={older} />
          <FollowupResults roundId={round.id} />
          <p className="mt-10 text-base text-ink-muted">Kód {round.code} už nefunguje.</p>
        </>
      )}

      <div className="mt-16 border-t border-line pt-8 print:hidden">
        <ConfirmAction
          action={deleteRound}
          id={round.id}
          label="Smazat průzkum"
          question={`Smazat průzkum „${round.name}“? Smažou se i všechny jeho odpovědi (${done} dokončených posouzení). Nejde to vrátit.`}
          confirmLabel="Smazat"
        />
      </div>
    </AdminFrame>
  );
}

async function EndedResults({ round, older }: { round: Round; older: Round[] }) {
  const results = await roundResults(round.id);
  if (results.summary.suppressed) {
    return (
      <Card className="mt-8">
        <p className="text-lg">Průzkum dokončilo méně než {MIN_GROUP_SIZE} lidí.</p>
        <p className="mt-1 text-base text-ink-muted">Kvůli ochraně soukromí jeho výsledky neukazujeme.</p>
      </Card>
    );
  }

  // Nearest older round with visible results.
  let before: { name: string; summary: Awaited<ReturnType<typeof roundSummary>> } | undefined;
  for (const r of older) {
    const summary = await roundSummary(r.id);
    if (!summary.suppressed) {
      before = { name: r.name, summary };
      break;
    }
  }

  return (
    <>
      <StatRow>
        <Stat label="Dokončená posouzení" value={results.summary.respondents} />
        <Stat
          label="Potřebují osobní úvod"
          value={results.level0NotPassed}
          note="neprošli úvodním vyzkoušením s myší"
        />
      </StatRow>

      <FocusSection
        focus={buildFocus({
          needSupportPct: results.summary.needSupportPct,
          before: before && { name: before.name, needSupportPct: before.summary.needSupportPct },
          workplaces: results.workplaces,
          tasks: results.tasks,
          level0NotPassed: results.level0NotPassed,
        })}
      />

      <Section
        title="Oblasti"
        intro={`${NEED_SUPPORT_EXPLAINED}${before ? ` „Minule“ je průzkum ${before.name}.` : ""}`}
      >
        <AreaMeters now={results.summary.needSupportPct} before={before?.summary.needSupportPct} />
      </Section>

      <Section
        title="Pracoviště"
        intro={`Stejný podíl po pracovištích. Pracoviště s méně než ${MIN_GROUP_SIZE} odpověďmi skrýváme kvůli ochraně soukromí.`}
      >
        <WorkplaceTable rows={results.workplaces} />
      </Section>

      <Link
        href={`/admin/stages?round=${round.id}`}
        className="mt-8 inline-flex min-h-11 items-center text-base font-medium text-accent print:hidden"
      >
        Stupně připravenosti tohoto průzkumu ›
      </Link>
    </>
  );
}

export default function RoundPage({ params }: PageProps<"/admin/rounds/[id]">) {
  return (
    <Suspense>
      <RoundTab params={params} />
    </Suspense>
  );
}
