// The one area chart of an ended round: per DigComp 3.0 area, one bar in three parts
// (needs support · at the target · above it), the "needs support" share written out with last
// round's share. The exact split into all five levels sits in a fold under it.
// Server component, aggregates only.
import { AREA_LEVEL_LABEL_CS, AREA_LEVELS, AREAS } from "@/assessment/areas";
import type { AreaLevelDistribution, NeedSupport } from "@/lib/aggregate";
import { More } from "./fold";

/** The three parts of the bar. The text under it carries the meaning too (WCAG 1.4.1). */
const BANDS = [
  { key: "need", label: "Potřebuje podporu", style: "bg-attention" },
  { key: "target", label: "Na cíli (Středně pokročilá)", style: "bg-need-3" },
  { key: "above", label: "Nad cílem", style: "bg-accent" },
] as const;

export function AreaDistributionChart({
  distribution,
  needSupport,
  before,
}: {
  distribution: AreaLevelDistribution;
  /** The same "needs support" figure as the focus section and the workplace table. */
  needSupport: NeedSupport;
  before?: NeedSupport;
}) {
  return (
    <>
      <ul className="mt-6 space-y-5 rounded-3xl border border-line bg-surface px-5 py-5 break-inside-avoid sm:px-6">
        {AREAS.map(({ id, nameCs }) => {
          const d = distribution[id];
          const need = needSupport[id];
          const prev = before?.[id];
          if (!d || need === undefined) {
            return (
              <li key={id}>
                <p className="text-lg font-semibold">{nameCs}</p>
                <p className="text-base text-ink-muted">Málo měření, neukazujeme.</p>
              </li>
            );
          }
          const above = d.advanced + d.highly_advanced;
          const parts = { need, above, target: Math.max(0, 100 - need - above) };
          const summary = BANDS.map((b) => `${b.label} ${parts[b.key]} %`).join(" · ");
          return (
            <li key={id}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <p className="text-lg font-semibold">{nameCs}</p>
                <p className="text-base">
                  <span className="font-semibold tabular-nums">{need} %</span> potřebuje podporu
                  {prev !== undefined && <span className="text-ink-muted"> · minule {prev} %</span>}
                </p>
              </div>
              <div role="img" aria-label={summary} className="mt-2 flex h-3 overflow-hidden rounded-full bg-canvas">
                {BANDS.map((b) =>
                  parts[b.key] > 0 ? (
                    <span key={b.key} className={b.style} style={{ width: `${parts[b.key]}%` }} />
                  ) : null,
                )}
              </div>
            </li>
          );
        })}
        <li aria-hidden className="flex flex-wrap gap-x-5 gap-y-1 border-t border-line pt-4 text-sm text-ink-muted">
          {BANDS.map((b) => (
            <span key={b.key} className="inline-flex items-center gap-1.5">
              <span className={`inline-block size-3 rounded-sm ${b.style}`} />
              {b.label}
            </span>
          ))}
        </li>
      </ul>
      <More label="Rozložení do všech pěti úrovní" bodyClassName="text-ink">
        <LevelTable distribution={distribution} />
      </More>
    </>
  );
}

/** Every DigComp level per area, in numbers. Wide screens: a table; phones scroll it sideways. */
function LevelTable({ distribution }: { distribution: AreaLevelDistribution }) {
  return (
    <div className="overflow-x-auto rounded-3xl border border-line bg-surface">
      <table className="w-full min-w-[40rem] text-left text-base">
        <thead>
          <tr className="border-b border-line text-sm text-ink-muted">
            <th scope="col" className="px-5 py-3 font-medium">
              Oblast
            </th>
            {AREA_LEVELS.map((l) => (
              <th key={l} scope="col" className="px-3 py-3 text-right font-medium">
                {AREA_LEVEL_LABEL_CS[l]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {AREAS.map(({ id, nameCs }) => {
            const d = distribution[id];
            return (
              <tr key={id}>
                <th scope="row" className="px-5 py-3 font-medium">
                  {nameCs}
                </th>
                {AREA_LEVELS.map((l) => (
                  <td key={l} className="px-3 py-3 text-right tabular-nums">
                    {d ? `${d[l]} %` : "–"}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
