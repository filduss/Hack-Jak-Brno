import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AREAS } from "@/assessment/areas";
import { ButtonLink, Card, Heading, Lead } from "@/components/ui";
import { isAdmin } from "@/lib/admin";
import { MIN_GROUP_SIZE, TREND_MAX_ROUNDS } from "@/lib/config";
import { completedCount, listRounds, roundSummary } from "@/lib/round-results";
import { formatDay, formatPeriod } from "@/lib/rounds";
import {
  AdminFrame,
  AdminLogin,
  areaRows,
  DataCard,
  DataCards,
  NEED_SUPPORT_EXPLAINED,
  Section,
  Stat,
  StatRow,
} from "./parts";
import { TrendChart } from "./trend-chart";

// Admin overview: how results change across ended survey rounds. Aggregates only, never a person (P9).
// Running rounds show only how many people finished; their results appear when they end.

export const metadata: Metadata = { title: "Správa · Myška" };

async function Overview() {
  if (!(await isAdmin())) return <AdminLogin />;

  const rounds = await listRounds();
  const running = rounds.filter((r) => r.status === "running");
  const ended = rounds.filter((r) => r.status === "ended"); // newest first
  const [runningDone, summaries] = await Promise.all([
    Promise.all(running.map((r) => completedCount(r.id))),
    Promise.all(ended.map((r) => roundSummary(r.id))),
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
      <Lead>Jak se mění digitální dovednosti mezi průzkumy. Jen souhrny, nikdy výsledky jednotlivců.</Lead>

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
                note="ve všech ukončených průzkumech"
              />
            </StatRow>
          )}

          {trend.length === 0 ? (
            <Card className="mt-10">
              <p className="text-lg">Výsledky se tu ukážou, až skončí první průzkum.</p>
              <p className="mt-1 text-base text-ink-muted">
                Průzkum musí dokončit aspoň {MIN_GROUP_SIZE} lidí, jinak výsledky kvůli soukromí skrýváme.
              </p>
            </Card>
          ) : (
            <Section
              title="Kolik lidí potřebuje podporu"
              intro={`${NEED_SUPPORT_EXPLAINED} Nejnovější průzkum je zvýrazněný.`}
            >
              <ul className="mt-6 grid gap-4 md:grid-cols-2">
                {AREAS.map((a) => {
                  const latest = trend.at(-1)!.summary.needSupportPct[a.id];
                  const before = trend.at(-2)?.summary.needSupportPct[a.id];
                  return (
                    <li key={a.id} className="rounded-3xl border border-line bg-surface px-6 pt-5 pb-6">
                      <h3 className="text-lg font-semibold">{a.nameCs}</h3>
                      <p className="mt-1">
                        <span className="text-3xl font-semibold tracking-tight">
                          {latest === undefined ? "–" : `${latest} %`}
                        </span>
                        {before !== undefined && (
                          <span className="ml-2 text-base text-ink-muted">minule {before} %</span>
                        )}
                      </p>
                      <TrendChart
                        area={a.nameCs}
                        points={trend.map((r) => ({ label: r.name, value: r.summary.needSupportPct[a.id] }))}
                      />
                    </li>
                  );
                })}
              </ul>

              <details className="mt-6">
                <summary className="inline-flex min-h-11 cursor-pointer items-center text-base font-medium text-accent">
                  Zobrazit čísla v tabulce
                </summary>
                <TrendTable rows={endedRows} />
              </details>
            </Section>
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

export default function AdminPage() {
  return (
    <Suspense>
      <Overview />
    </Suspense>
  );
}
