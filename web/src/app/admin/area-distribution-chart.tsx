// 100% horizontal stacked bar chart across all 5 DigComp 3.0 proficiency levels per area.
// Pure Server Component, aggregate percentages only, WCAG-safe with visible text summaries.
import { AREA_LEVEL_LABEL_CS, AREA_LEVELS, AREAS } from "@/assessment/areas";
import type { AreaLevel } from "@/assessment/types";
import type { AreaLevelDistribution } from "@/lib/aggregate";

const LEVEL_BAR_STYLE: Record<AreaLevel, string> = {
  below_basic: "bg-attention-soft text-attention",
  basic: "bg-line text-ink",
  intermediate: "bg-need-3 text-ink",
  advanced: "bg-accent/70 text-white",
  highly_advanced: "bg-accent text-white",
};

const LEVEL_SWATCH_STYLE: Record<AreaLevel, string> = {
  below_basic: "bg-attention-soft border-attention/40",
  basic: "bg-line border-line-strong/40",
  intermediate: "bg-need-3 border-accent/30",
  advanced: "bg-accent/70 border-accent",
  highly_advanced: "bg-accent border-accent-strong",
};

export function AreaDistributionChart({ distribution }: { distribution: AreaLevelDistribution }) {
  return (
    <div className="mt-4">
      <ul className="space-y-4">
        {AREAS.map(({ id, nameCs }) => {
          const dist = distribution[id];
          const targetShare = dist ? dist.intermediate + dist.advanced + dist.highly_advanced : null;
          const srSummary = dist
            ? AREA_LEVELS.map((l) => `${AREA_LEVEL_LABEL_CS[l]}: ${dist[l]} %`).join(", ")
            : "V této oblasti nebyl dostatek měření.";

          return (
            <li key={id}>
              <div className="flex flex-wrap items-baseline justify-between gap-2 text-base">
                <span className="font-semibold text-ink">
                  <span className="mr-1.5 text-ink-muted">{id}.</span>
                  {nameCs}
                </span>
                <span className="text-sm font-semibold text-accent tabular-nums">
                  {targetShare === null ? "Neměřeno" : `Cíl a výš: ${targetShare} %`}
                </span>
              </div>

              {dist ? (
                <div
                  role="img"
                  aria-label={`${nameCs} — ${srSummary}`}
                  className="mt-1.5 flex h-7 w-full overflow-hidden rounded-xl border border-line bg-canvas"
                >
                  {AREA_LEVELS.map((level, idx) => {
                    const pct = dist[level];
                    if (pct <= 0) return null;
                    return (
                      <div
                        key={level}
                        style={{ width: `${pct}%` }}
                        title={`${AREA_LEVEL_LABEL_CS[level]}: ${pct} %`}
                        className={`flex items-center justify-center overflow-hidden text-xs font-semibold tabular-nums ${
                          idx < AREA_LEVELS.length - 1 ? "border-r border-surface" : ""
                        } ${LEVEL_BAR_STYLE[level]}`}
                      >
                        {pct >= 12 ? `${pct} %` : null}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="mt-1.5 flex h-7 w-full items-center rounded-xl border border-dashed border-line bg-canvas px-3 text-xs text-ink-muted">
                  Nedostatek odpovědí k zobrazení
                </div>
              )}
              <p className="sr-only">{srSummary}</p>
            </li>
          );
        })}
      </ul>

      <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 border-t border-line pt-3 text-sm text-ink-muted">
        {AREA_LEVELS.map((level) => (
          <span key={level} className="inline-flex items-center gap-1.5">
            <span
              aria-hidden
              className={`inline-block size-3.5 rounded-sm border ${LEVEL_SWATCH_STYLE[level]}`}
            />
            <span>{AREA_LEVEL_LABEL_CS[level]}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
