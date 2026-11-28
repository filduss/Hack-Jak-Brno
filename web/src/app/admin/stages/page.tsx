import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Card, Heading, Lead } from "@/components/ui";
import { isAdmin } from "@/lib/admin";
import { MIN_GROUP_SIZE } from "@/lib/config";
import { DEVICE_LABEL_CS, DEVICE_ON_CS, parseDevice, type Device } from "@/lib/devices";
import { listRounds, partSizes, roundReadiness } from "@/lib/round-results";
import { formatPeriod } from "@/lib/rounds";
import { EmramTab } from "../emram-tab";
import { FoldAll } from "../fold-controls";
import { AdminFrame, AdminLogin, DeviceSwitch } from "../parts";

// Readiness stages of one ENDED round. A running round never shows results (live numbers would let a
// manager match an answer to the person who just gave it), so only ended rounds can be picked.

export const metadata: Metadata = { title: "Stupně připravenosti (odhad EMRAM) · Správa · Myška" };

async function Stages({
  searchParams,
}: {
  searchParams: Promise<{ round?: string | string[]; device?: string | string[] }>;
}) {
  if (!(await isAdmin())) return <AdminLogin />;
  const { round: wanted, device: rawDevice } = await searchParams;
  const device = parseDevice(rawDevice);
  const rounds = await listRounds();
  const ended = rounds.filter((r) => r.status === "ended"); // newest first
  const round = ended.find((r) => r.id === wanted) ?? ended[0]; // anything else falls back to the newest

  return (
    <AdminFrame rounds={rounds} active="stages">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Heading>Stupně připravenosti (odhad EMRAM)</Heading>
          {round && (
            <Lead>
              Průzkum {round.name} · {formatPeriod(round.startDate, round.endDate)} · {DEVICE_LABEL_CS[device]}
            </Lead>
          )}
        </div>
        {round && <FoldAll />}
      </div>
      {!round ? (
        <Card className="mt-8">
          <p className="text-lg">Stupně se tu ukážou, až skončí první průzkum.</p>
          <p className="mt-1 text-base text-ink-muted">Do té doby kvůli ochraně soukromí žádné výsledky neukazujeme.</p>
        </Card>
      ) : (
        <>
          {ended.length > 1 && (
            <nav aria-label="Průzkum" className="no-print mt-4 flex flex-wrap gap-2">
              {ended.map((r) => (
                <Link
                  key={r.id}
                  href={`/admin/stages?round=${r.id}${device === "mobile" ? "&device=mobile" : ""}`}
                  aria-current={r.id === round.id ? "page" : undefined}
                  className={`inline-flex min-h-11 items-center rounded-xl border px-4 text-base ${
                    r.id === round.id
                      ? "border-accent bg-accent-soft font-semibold text-ink"
                      : "border-line text-ink-muted hover:text-ink"
                  }`}
                >
                  {r.name}
                </Link>
              ))}
            </nav>
          )}
          <DeviceSwitch
            active={device}
            path="/admin/stages"
            params={{ round: round.id }}
            sizes={await partSizes(round.id)}
          />
          <Readiness roundId={round.id} device={device} />
        </>
      )}
    </AdminFrame>
  );
}

async function Readiness({ roundId, device }: { roundId: string; device: Device }) {
  const readiness = await roundReadiness(roundId, device);
  if (readiness.suppressed) {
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
  return <EmramTab readiness={readiness} />;
}

export default function StagesPage({ searchParams }: PageProps<"/admin/stages">) {
  return (
    <Suspense>
      <Stages searchParams={searchParams} />
    </Suspense>
  );
}
