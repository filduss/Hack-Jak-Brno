import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AREAS } from "@/assessment/areas";
import { DigCompRadar } from "@/components/digcomp-radar";
import { ButtonLink, Card, Heading, Lead } from "@/components/ui";
import { isAdmin } from "@/lib/admin";
import { readyFromNeedSupport } from "@/lib/aggregate";
import { MIN_GROUP_SIZE, TREND_MAX_ROUNDS } from "@/lib/config";
import { DEVICE_ON_CS, parseDevice } from "@/lib/devices";
import { completedCount, listRounds, roundSummary } from "@/lib/round-results";
import { formatDay, formatPeriod } from "@/lib/rounds";
import {
  AdminFrame,
  AdminLogin,
  AreaMeters,
  areaRows,
  DataCard,
  DataCards,
  DeviceSwitch,
  NEED_SUPPORT_EXPLAINED,
  Section,
  Stat,
  StatRow,
} from "./parts";
import { More } from "./fold";
import { TrendChart } from "./trend-chart";

// Admin overview: how results change across ended survey rounds. Aggregates only, never a person (P9).
// Running rounds show only how many people finished; their results appear when they end.

export const metadata: Metadata = { title: "Správa · Myška" };

async function Overview({ searchParams }: { searchParams: Promise<{ device?: string | string[] }> }) {
  if (!(await isAdmin())) return <AdminLogin />;
  const device = parseDevice((await searchParams).device);

  const rounds = await listRounds();
  const running = rounds.filter((r) => r.status === "running");
  const ended = rounds.filter((r) => r.status === "ended"); // newest first
  const [runningDone, summaries] = await Promise.all([
    Promise.all(running.map((r) => completedCount(r.id))),
    Promise.all(ended.map((r) => roundSummary(r.id, device))),
  ]);
  const endedRows = ended.map((r, i) => ({ ...r, summary: summaries[i] }));
  // Charts: oldest left, newest right; only rounds big enough to show.
  const trend = endedRows
    .filter((r) => !r.summary.suppressed)
    .slice(0, TREND_MAX_ROUNDS)
    .reverse();

  return (
    <AdminFrame rounds={rounds} active="overview">
      <Heading>Přehled</Heading>
      <Lead>Vývoj digitálních dovedností mezi průzkumy.</Lead>
      <p className="mt-2 text-base text-ink-muted">Jen souhrny, nikdy výsledky jednotlivců.</p>
      {ended.length > 0 && <DeviceSwitch active={device} path="/admin" />}

      {rounds.length === 0 ? (
        <Card className="mt-10">
          <p className="text-lg">Zatím tu není žádný průzkum.</p>
          <p className="mt-1 text-base text-ink-muted">
            Založte průzkum, dejte zaměstnancům jeho kód a po skončení tu uvidíte výsledky.
          </p>
          <ButtonLink href="/admin/rounds/new" className="mt-6 sm:w-auto">
            Založit první průzkum
          </ButtonLink>
        </Card>
      ) : (
        <>
          {running.map((r, i) => (
            <Link
              key={r.id}
              href={`/admin/rounds/${r.id}`}
              className="mt-8 flex items-center justify-between gap-4 rounded-3xl border border-line bg-surface px-6 py-5 hover:border-accent"
            >
              <span>
                <span className="block text-lg font-semibold">Probíhá: {r.name}</span>
                <span className="block text-base text-ink-muted">
                  Do {formatDay(r.endDate)} · zatím {runningDone[i]} dokončených posouzení
                </span>
              </span>
              <span aria-hidden className="text-2xl text-ink-muted">
                ›
              </span>
            </Link>
          ))}

          {ended.length > 0 && (
            <StatRow>
              <Stat label="Ukončené průzkumy" value={ended.length} />
              <Stat
                label="Dokončená posouzení"
                value={endedRows.reduce((sum, r) => sum + r.summary.respondents, 0)}
                note={`ve všech ukončených průzkumech, ${DEVICE_ON_CS[device]}`}
              />
            </StatRow>
          )}

          {trend.length === 0 ? (
            <Card className="mt-10">
              <p className="text-lg">Výsledky se tu ukážou, až skončí první průzkum.</p>
              <p className="mt-1 text-base text-ink-muted">
                Průzkum musí {DEVICE_ON_CS[device]} dokončit aspoň {MIN_GROUP_SIZE} lidí, jinak výsledky kvůli soukromí
                skrýváme.
              </p>
            </Card>
          ) : (
            <>
              {(() => {
                const latest = trend.at(-1)!;
                const prev = trend.at(-2);
                return (
                  <Section
                    title="Profil nemocnice podle DigComp 3.0"
                    intro={`Podíl lidí na cílové úrovni Středně pokročilá a výš (${latest.name}, ${DEVICE_ON_CS[device]}).`}
                    help="Čím dál od středu, tím vyšší podíl zaměstnanců zvládá danou oblast samostatně na cílové úrovni pro nový NIS. Přerušovaná čára ukazuje předchozí průzkum."
                  >
                    <div className="mt-6 rounded-3xl border border-line bg-surface p-5 break-inside-avoid sm:p-6">
                      <DigCompRadar
                        values={readyFromNeedSupport(latest.summary.needSupportPct)}
                        seriesLabel={latest.name}
                        before={prev ? readyFromNeedSupport(prev.summary.needSupportPct) : undefined}
                        beforeLabel={prev?.name}
                        metricDescription="podíl na cílové úrovni Středně pokročilá a výš"
                      />
                    </div>
                  </Section>
                );
              })()}

              <Section
                title="Kolik lidí potřebuje podporu"
                intro={`Nejnovější průzkum: ${trend.at(-1)!.name}, ${DEVICE_ON_CS[device]}.`}
                help={NEED_SUPPORT_EXPLAINED}
              >
                <AreaMeters now={trend.at(-1)!.summary.needSupportPct} before={trend.at(-2)?.summary.needSupportPct} />
              </Section>

              <More label="Vývoj v grafech" className="mt-6" bodyClassName="text-ink">
                <p className="text-ink-muted">Nejnovější průzkum je zvýrazněný.</p>
                <ul className="grid gap-4 md:grid-cols-2">
                  {AREAS.map((a) => (
                    <li key={a.id} className="rounded-3xl border border-line bg-surface px-6 pt-5 pb-6">
                      <h3 className="text-lg font-semibold text-ink">{a.nameCs}</h3>
                      <TrendChart
                        area={a.nameCs}
                        points={trend.map((r) => ({ label: r.name, value: r.summary.needSupportPct[a.id] }))}
                      />
                    </li>
                  ))}
                </ul>
              </More>

              <More label="Čísla v tabulce" className="mt-2" bodyClassName="text-ink">
                <TrendTable rows={endedRows} />
              </More>
            </>
          )}
        </>
      )}
    </AdminFrame>
  );
}

type EndedRow = Awaited<ReturnType<typeof listRounds>>[number] & {
  summary: Awaited<ReturnType<typeof roundSummary>>;
};

/** Table twin of the charts: every ended round, newest first. Cards on phones. */
function TrendTable({ rows }: { rows: EndedRow[] }) {
  return (
    <>
      <DataCards>
        {rows.map((r) =>
          r.summary.suppressed ? (
            <DataCard
              key={r.id}
              title={r.name}
              subtitle={`${formatPeriod(r.startDate, r.endDate)} · méně než ${MIN_GROUP_SIZE} dokončených, skryto`}
            />
          ) : (
            <DataCard
              key={r.id}
              title={r.name}
              subtitle={`${formatPeriod(r.startDate, r.endDate)} · ${r.summary.respondents} lidí`}
              rows={areaRows(r.summary.needSupportPct)}
            />
          ),
        )}
      </DataCards>
      <TrendTableWide rows={rows} />
    </>
  );
}

function TrendTableWide({ rows }: { rows: EndedRow[] }) {
  return (
    <div className="mt-4 hidden overflow-x-auto rounded-3xl border border-line bg-surface lg:block">
      <table className="w-full min-w-[46rem] text-left text-base">
        <thead>
          <tr className="border-b border-line text-sm text-ink-muted">
            <th scope="col" className="px-5 py-3 font-medium">
              Průzkum
            </th>
            <th scope="col" className="px-3 py-3 text-right font-medium">
              Lidí
            </th>
            {AREAS.map((a) => (
              <th key={a.id} scope="col" className="px-3 py-3 text-right font-medium">
                {a.nameCs}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((r) => (
            <tr key={r.id}>
              <th scope="row" className="px-5 py-3 font-medium">
                {r.name}
                <span className="block text-sm font-normal text-ink-muted">{formatPeriod(r.startDate, r.endDate)}</span>
              </th>
              {r.summary.suppressed ? (
                <td colSpan={AREAS.length + 1} className="px-3 py-3 text-right text-ink-muted">
                  Méně než {MIN_GROUP_SIZE} dokončených, skryto
                </td>
              ) : (
                <>
                  <td className="px-3 py-3 text-right tabular-nums">{r.summary.respondents}</td>
                  {AREAS.map((a) => {
                    const pct = r.summary.needSupportPct[a.id];
                    return (
                      <td key={a.id} className="px-3 py-3 text-right tabular-nums">
                        {pct === undefined ? "–" : `${pct} %`}
                      </td>
                    );
                  })}
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function AdminPage({ searchParams }: PageProps<"/admin">) {
  return (
    <Suspense>
      <Overview searchParams={searchParams} />
    </Suspense>
  );
}
