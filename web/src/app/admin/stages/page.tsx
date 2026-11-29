import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/ui";
import { isAdmin } from "@/lib/admin";
import { MIN_GROUP_SIZE } from "@/lib/config";
import { DEVICE_LABEL_CS, DEVICE_ON_CS, parseDevice, type Device } from "@/lib/devices";
import { listRounds, partSizes, roundReadiness } from "@/lib/round-results";
import { EmramTab } from "../emram-tab";
import { AdminFrame, AdminLogin, DeviceSwitch } from "../parts";

// Readiness stages of one ENDED round. A running round never shows results (live numbers would let a
// manager match an answer to the person who just gave it), so only ended rounds can be picked.

const PILL = "inline-flex min-h-11 items-center rounded-lg border px-3 text-sm";
const PILL_ON = "border-accent bg-accent-soft font-semibold text-ink";
const PILL_OFF = "border-line text-ink-muted hover:text-ink";

export const metadata: Metadata = { title: "Připravenost lidí (podle vzoru EMRAM) · Admin · Myška" };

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
      <h1 className="text-2xl font-semibold tracking-tight">Připravenost lidí (podle vzoru EMRAM)</h1>
      {!round ? (
        <Card className="mt-8">
          <p className="text-lg">Stupně se tu ukážou, až skončí první průzkum.</p>
          <p className="mt-1 text-base text-ink-muted">Do té doby kvůli ochraně soukromí žádné výsledky neukazujeme.</p>
        </Card>
      ) : (
        <>
          {/* Compact pickers in one row: which ended round, which part. */}
          <div className="no-print mt-3 flex flex-wrap items-center gap-x-6 gap-y-2">
            {ended.length > 1 && (
              <nav aria-label="Průzkum" className="flex flex-wrap gap-1.5">
                {ended.map((r) => (
                  <Link
                    key={r.id}
                    href={`/admin/stages?round=${r.id}${device === "mobile" ? "&device=mobile" : ""}`}
                    aria-current={r.id === round.id ? "page" : undefined}
                    className={`${PILL} ${r.id === round.id ? PILL_ON : PILL_OFF}`}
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

              compact
            />
          </div>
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
