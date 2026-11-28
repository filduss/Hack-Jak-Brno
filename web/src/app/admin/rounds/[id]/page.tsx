import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { AREAS } from "@/assessment/areas";
import { DigCompRadar } from "@/components/digcomp-radar";
import { Card, Heading, Lead } from "@/components/ui";
import { isAdmin } from "@/lib/admin";
import { readyFromNeedSupport } from "@/lib/aggregate";
import { MIN_GROUP_SIZE } from "@/lib/config";
import { DEVICE_LABEL_CS, DEVICE_ON_CS, parseDevice, type Device } from "@/lib/devices";
import { buildFocus } from "@/lib/focus";
import { completedCount, listRounds, partSizes, roundResults, roundSummary, type RoundRow } from "@/lib/round-results";
import { roundPdfFilenames } from "@/lib/pdf/filenames";
import { formatDay, formatPeriod, lastDay, STATUS_LABEL_CS, type RoundStatus } from "@/lib/rounds";
import { workplacesForRoundSelection } from "@/lib/workplaces-server";
import { deleteRound, endRound } from "../../actions";
import { AreaDistributionChart } from "../../area-distribution-chart";
import { ConfirmAction } from "../../forms";
import { FoldAll } from "../../fold-controls";
import { FoldSection, More } from "../../fold";
import { FocusSection } from "../../focus-parts";
import { FollowupResults } from "../../followup-parts";
import { RoundExportActions } from "./export-actions";
import {
  AdminFrame,
  AdminLogin,
  AreaMeters,
  countCs,
  DeviceSwitch,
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

async function RoundTab({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ device?: string | string[] }>;
}) {
  if (!(await isAdmin())) return <AdminLogin />;
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const device = parseDevice(sp.device);
  const rounds = await listRounds();
  const round = rounds.find((r) => r.id === id);
  if (!round) notFound();

  // Older ended rounds, nearest first: the comparison for "minule".
  const older = rounds.filter((r) => r.status === "ended" && r.startDate < round.startDate);
  const done = await completedCount(round.id);
  const reportDevice = round.status === "ended" ? device : undefined;
  const activeWorkplaces = round.status !== "ended" ? await workplacesForRoundSelection(round.id) : [];

  return (
    <AdminFrame rounds={rounds} active={round.id}>
      <div className="mb-6 hidden items-center gap-3 border-b border-line pb-4 print:flex">
        {/* eslint-disable-next-line @next/next/no-img-element -- static print logo */}
        <img src="/myska.svg" alt="" width={36} height={36} />
        <div>
          <p className="text-sm font-semibold tracking-wide text-accent uppercase">
            Myška · Digitální připravenost na nový NIS · Fakultní nemocnice Brno
          </p>
          <p className="text-xs text-ink-muted">
            Pouze souhrnné výsledky (skupiny od {MIN_GROUP_SIZE} osob)
            {reportDevice ? ` · Část: ${DEVICE_LABEL_CS[reportDevice]}` : ""}
          </p>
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
          <RoundExportActions
            roundId={round.id}
            device={reportDevice}
            pdfFilename={roundPdfFilenames(round.name, reportDevice).utf8}
          />
          <Link
            href={`/admin/rounds/${round.id}/edit`}
            className="inline-flex min-h-11 items-center rounded-xl px-3 text-base font-medium text-accent hover:bg-accent-soft"
          >
            Upravit
          </Link>
          {round.status === "ended" && <FoldAll />}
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
          <Card className="mt-6">
            <p className="text-base text-ink-muted">Pracoviště v průzkumu ({activeWorkplaces.length})</p>
            <p className="mt-1 text-base">{activeWorkplaces.map((w) => w.name).join(", ")}</p>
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
          <DeviceSwitch active={device} path={`/admin/rounds/${round.id}`} sizes={await partSizes(round.id)} />
          <EndedResults round={round} older={older} device={device} />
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

async function EndedResults({ round, older, device }: { round: Round; older: Round[]; device: Device }) {
  const results = await roundResults(round.id, device);
  if (results.summary.suppressed) {
    return (
      <Card className="mt-8">
        <p className="text-lg">
          {DEVICE_LABEL_CS[device]}: průzkum {DEVICE_ON_CS[device]} dokončilo méně než {MIN_GROUP_SIZE} lidí.
        </p>
        <p className="mt-1 text-base text-ink-muted">
          Kvůli ochraně soukromí jeho výsledky neukazujeme. Podívejte se na druhou část nahoře.
        </p>
      </Card>
    );
  }

  // Nearest older round with visible results in the same part.
  let before: { name: string; summary: Awaited<ReturnType<typeof roundSummary>> } | undefined;
  for (const r of older) {
    const summary = await roundSummary(r.id, device);
    if (!summary.suppressed) {
      before = { name: r.name, summary };
      break;
    }
  }

  // Teaser of "Oblasti": the area that needs the most support (ties: the first in AREAS).
  let top = AREAS[0].id;
  for (const a of AREAS) {
    if ((results.summary.needSupportPct[a.id] ?? -1) > (results.summary.needSupportPct[top] ?? -1)) top = a.id;
  }
  const topPct = results.summary.needSupportPct[top];
  const strongest =
    topPct === undefined
      ? undefined
      : `Nejvíc podpory potřebuje ${AREAS.find((a) => a.id === top)!.nameCs} (${topPct} %)`;
  // Teaser of "Pracoviště": counts of workplaces, never of people.
  const shown = results.workplaces.filter((w) => w.respondents !== 0 && !w.suppressed).length;
  const hidden = results.workplaces.filter((w) => w.suppressed).length;

  return (
    <>
      <StatRow>
        <Stat label={`Dokončená posouzení ${DEVICE_ON_CS[device]}`} value={results.summary.respondents} />
        <Stat
          label="Potřebují osobní úvod"
          value={results.level0NotPassed}
          note="za celý průzkum, neprošli úvodním vyzkoušením s myší"
        />
      </StatRow>

      <Section
        title="Profil průzkumu podle DigComp 3.0"
        intro="Podíl zaměstnanců na cílové úrovni a rozložení všech pěti úrovní podle DigComp 3.0."
        help="Vlevo je podíl lidí na cílové úrovni Středně pokročilá a výš (čím dál od středu, tím lépe). Vpravo je přesné rozložení do všech pěti úrovní rámce DigComp 3.0."
      >
        <div className="mt-6 grid gap-4 lg:grid-cols-2 lg:items-start">
          <div className="rounded-3xl border border-line bg-surface p-5 break-inside-avoid">
            <h3 className="text-lg font-semibold">Cílová úroveň (Středně pokročilá a výš)</h3>
            <DigCompRadar
              values={readyFromNeedSupport(results.summary.needSupportPct)}
              seriesLabel={round.name}
              before={before ? readyFromNeedSupport(before.summary.needSupportPct) : undefined}
              beforeLabel={before?.name}
              metricDescription="podíl na cílové úrovni Středně pokročilá a výš"
            />
          </div>
          <div className="rounded-3xl border border-line bg-surface p-5 break-inside-avoid">
            <h3 className="text-lg font-semibold">Rozložení úrovní podle oblastí</h3>
            <AreaDistributionChart distribution={results.areaLevels} />
          </div>
        </div>
      </Section>

      <FocusSection
        focus={buildFocus({
          needSupportPct: results.summary.needSupportPct,
          before: before && { name: before.name, needSupportPct: before.summary.needSupportPct },
          workplaces: results.workplaces,
          tasks: results.tasks,
          level0NotPassed: results.level0NotPassed,
        })}
      />

      <FoldSection id="oblasti" title="Oblasti" teaser={strongest}>
        <More bodyClassName="text-ink-muted">
          <p>
            {NEED_SUPPORT_EXPLAINED}
            {before ? ` „Minule“ je průzkum ${before.name}.` : ""}
          </p>
        </More>
        <AreaMeters now={results.summary.needSupportPct} before={before?.summary.needSupportPct} />
      </FoldSection>

      <FoldSection
        id="pracoviste"
        title="Pracoviště"
        teaser={`${countCs(shown, ["pracoviště s výsledky", "pracoviště s výsledky", "pracovišť s výsledky"])}${
          hidden > 0 ? `, ${hidden} ${hidden === 1 ? "skryté" : hidden <= 4 ? "skrytá" : "skrytých"}` : ""
        }`}
      >
        <More>
          <p>
            Stejný podíl po pracovištích. Pracoviště s méně než {MIN_GROUP_SIZE} odpověďmi skrýváme kvůli ochraně
            soukromí.
          </p>
        </More>
        <WorkplaceTable rows={results.workplaces} />
      </FoldSection>

      <Link
        href={`/admin/stages?round=${round.id}${device === "mobile" ? "&device=mobile" : ""}`}
        className="mt-8 inline-flex min-h-11 items-center text-base font-medium text-accent print:hidden"
      >
        Stupně připravenosti tohoto průzkumu ›
      </Link>
    </>
  );
}

export default function RoundPage({ params, searchParams }: PageProps<"/admin/rounds/[id]">) {
  return (
    <Suspense>
      <RoundTab params={params} searchParams={searchParams} />
    </Suspense>
  );
}
