import { Suspense } from "react";
import type { Metadata } from "next";
import { AREAS } from "@/assessment/areas";
import { ButtonLink, Card, Heading } from "@/components/ui";
import { isAdmin } from "@/lib/admin";
import { MIN_GROUP_SIZE, TREND_MAX_ROUNDS } from "@/lib/config";
import { DEVICE_ON_CS, parseDevice } from "@/lib/devices";
import { listRounds, roundSummary } from "@/lib/round-results";
import {
  AdminFrame,
  AdminLogin,
  AreaMeters,
  DeviceSwitch,
  Figure,
  Figures,
  NEED_SUPPORT_EXPLAINED,
  plural,
  Section,
} from "./parts";
import { More } from "./fold";
import { TrendChart } from "./trend-chart";

// Admin overview: how results change across ended survey rounds. Aggregates only, never a person (P9).
// Running rounds are in the side navigation only; their results appear when they end.

export const metadata: Metadata = { title: "Admin · Myška" };

async function Overview({ searchParams }: { searchParams: Promise<{ device?: string | string[] }> }) {
  if (!(await isAdmin())) return <AdminLogin />;
  const device = parseDevice((await searchParams).device);

  const rounds = await listRounds();
  const ended = rounds.filter((r) => r.status === "ended"); // newest first
  const summaries = await Promise.all(ended.map((r) => roundSummary(r.id, device)));
  const endedRows = ended.map((r, i) => ({ ...r, summary: summaries[i] }));
  const done = endedRows.reduce((sum, r) => sum + r.summary.respondents, 0);
  // Charts: oldest left, newest right; only rounds big enough to show.
  const trend = endedRows
    .filter((r) => !r.summary.suppressed)
    .slice(0, TREND_MAX_ROUNDS)
    .reverse();

  return (
    <AdminFrame rounds={rounds} active="overview">
      <Heading>Přehled</Heading>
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
          {ended.length > 0 && (
            <Figures>
              <Figure
                value={ended.length}
                label={plural(ended.length, ["ukončený průzkum", "ukončené průzkumy", "ukončených průzkumů"])}
              />
              <Figure
                value={done}
                label={plural(done, ["dokončené posouzení", "dokončená posouzení", "dokončených posouzení"])}
              />
            </Figures>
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
              <Section title="Kolik lidí potřebuje podporu" help={NEED_SUPPORT_EXPLAINED}>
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
                        points={trend.map((r) => ({
                          label: r.name,
                          value: r.summary.needSupportPct[a.id],
                        }))}
                      />
                    </li>
                  ))}
                </ul>
              </More>
            </>
          )}
        </>
      )}
    </AdminFrame>
  );
}

export default function AdminPage({ searchParams }: PageProps<"/admin">) {
  return (
    <Suspense>
      <Overview searchParams={searchParams} />
    </Suspense>
  );
}
