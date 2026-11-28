// DigComp 3.0–inspired competence wheel for the post-test user result screen.
// Pure Server Component: 5 numbered radial sectors × 4 concentric proficiency rings.
import { AREA_LEVEL_LABEL_CS, AREAS, levelRank } from "@/assessment/areas";
import type { AreaDetails, AreaScores } from "@/assessment/scoring";
import {
  annularSectorPath,
  arcPath,
  AREA_LABEL_LINES,
  areaCalloutLayout,
  CX,
  CY,
  spokeAngleDeg,
  VIEW_H,
  VIEW_W,
} from "./digcomp-chart-geometry";

const HUB_R = 32;
const RING_INNER = 36;
const RING_STEP = 23; // 4 rings: 36..59, 59..82, 82..105, 105..128
const OUTER_R = RING_INNER + 4 * RING_STEP; // 128
const NIS_TARGET_R = RING_INNER + 2 * RING_STEP; // 82 (outer edge of "Středně pokročilá")
const SECTOR_HALF_DEG = 32.5; // 65° petal + 7° gap between sectors

const RING_OPACITY = [0.35, 0.55, 0.78, 1] as const;

const LEVEL_LEGEND = [
  { rank: 1, label: AREA_LEVEL_LABEL_CS.basic, opacity: RING_OPACITY[0] },
  { rank: 2, label: AREA_LEVEL_LABEL_CS.intermediate, opacity: RING_OPACITY[1] },
  { rank: 3, label: AREA_LEVEL_LABEL_CS.advanced, opacity: RING_OPACITY[2] },
  { rank: 4, label: AREA_LEVEL_LABEL_CS.highly_advanced, opacity: RING_OPACITY[3] },
] as const;

export function DigCompWheel({
  details,
  before,
  hrefBase,
}: {
  details: AreaDetails;
  before?: AreaScores;
  hrefBase?: string;
}) {
  const hasBefore = Boolean(before && AREAS.some(({ id }) => before[id] !== undefined));

  const ariaSummary = AREAS.map(({ id, nameCs }) => {
    const d = details[id];
    const current = d ? AREA_LEVEL_LABEL_CS[d.level] : "neměřeno";
    const prev = before?.[id];
    const prevText = prev ? `, minule ${AREA_LEVEL_LABEL_CS[prev]}` : "";
    const lowText = d?.confidence === "low" ? " (orientační)" : "";
    return `${id}. ${nameCs}: ${current}${lowText}${prevText}`;
  }).join("; ");

  return (
    <div className="mt-4">
      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        role="img"
        aria-label={`Profil v pěti oblastech DigComp 3.0: ${ariaSummary}`}
        className="mx-auto block h-auto w-full max-w-[33rem]"
      >
        {/* Central hub */}
        <circle cx={CX} cy={CY} r={HUB_R} fill="var(--color-surface)" stroke="var(--color-line)" strokeWidth={1.5} />
        <text
          x={CX}
          y={CY - 4}
          textAnchor="middle"
          fontSize={12}
          fontWeight={600}
          fill="var(--color-ink)"
        >
          DigComp
          <tspan x={CX} dy={15} fontSize={11.5} fill="var(--color-ink-muted)">
            3.0
          </tspan>
        </text>

        {/* Five competence sectors */}
        {AREAS.map(({ id }, index) => {
          const detail = details[id];
          const rank = detail ? levelRank(detail.level) : null;
          const prevLevel = before?.[id];
          const prevRank = prevLevel !== undefined ? levelRank(prevLevel) : null;
          const angle = spokeAngleDeg(index);
          const startDeg = angle - SECTOR_HALF_DEG;
          const endDeg = angle + SECTOR_HALF_DEG;
          const layout = areaCalloutLayout(index, OUTER_R);
          const titleLines = AREA_LABEL_LINES[id];
          const levelText = detail ? AREA_LEVEL_LABEL_CS[detail.level] : "Neměřeno";
          const href = hrefBase !== undefined && detail ? `${hrefBase}#oblast-${id}` : undefined;

          const sectorContent = (
            <>
              {[1, 2, 3, 4].map((ring) => {
                const r0 = RING_INNER + (ring - 1) * RING_STEP;
                const r1 = r0 + RING_STEP;
                const filled = rank !== null && ring <= rank;
                const unmeasured = rank === null;
                return (
                  <path
                    key={ring}
                    d={annularSectorPath(CX, CY, r0, r1, startDeg, endDeg)}
                    fill={filled ? "var(--color-accent)" : "var(--color-canvas)"}
                    fillOpacity={filled ? RING_OPACITY[ring - 1] : 1}
                    stroke={filled ? "var(--color-surface)" : "var(--color-line)"}
                    strokeWidth={filled ? 2 : 1}
                    strokeDasharray={unmeasured ? "3 3" : undefined}
                  />
                );
              })}

              {/* Calm inner rim mark when starting at "Začínáte" (below_basic) */}
              {rank === 0 && (
                <path
                  d={arcPath(CX, CY, HUB_R + 3, startDeg + 3, endDeg - 3)}
                  fill="none"
                  stroke="var(--color-accent)"
                  strokeWidth={3}
                  strokeLinecap="round"
                />
              )}

              {/* Optional previous attempt arc */}
              {prevRank !== null && (
                <path
                  d={arcPath(
                    CX,
                    CY,
                    prevRank === 0 ? HUB_R + 3 : RING_INNER + prevRank * RING_STEP,
                    startDeg + 2,
                    endDeg - 2,
                  )}
                  fill="none"
                  stroke="var(--color-ink)"
                  strokeOpacity={0.65}
                  strokeWidth={2.5}
                  strokeDasharray="4 3"
                  strokeLinecap="round"
                />
              )}

              {/* Numbered area badge */}
              <circle
                cx={layout.badge.x}
                cy={layout.badge.y}
                r={11}
                fill={detail ? "var(--color-accent-soft)" : "var(--color-canvas)"}
                stroke={detail ? "var(--color-accent)" : "var(--color-line-strong)"}
                strokeWidth={1.5}
              />
              <text
                x={layout.badge.x}
                y={layout.badge.y + 4}
                textAnchor="middle"
                fontSize={12}
                fontWeight={700}
                fill={detail ? "var(--color-accent)" : "var(--color-ink-muted)"}
              >
                {id}
              </text>

              {/* Area label and proficiency level */}
              <text
                x={layout.labelX}
                y={layout.labelY}
                textAnchor={layout.anchor}
                fontSize={13}
                fontWeight={600}
                fill="var(--color-ink)"
              >
                {titleLines.map((line, li) => (
                  <tspan key={line} x={layout.labelX} dy={li === 0 ? 0 : 16}>
                    {line}
                  </tspan>
                ))}
                <tspan
                  x={layout.labelX}
                  dy={layout.valueDy}
                  fontSize={12.5}
                  fontWeight={detail ? 700 : 500}
                  fill={detail ? "var(--color-accent)" : "var(--color-ink-muted)"}
                >
                  {levelText}
                </tspan>
                {detail?.confidence === "low" && (
                  <tspan x={layout.labelX} dy={14} fontSize={11} fontWeight={500} fill="var(--color-ink-muted)">
                    orientační
                  </tspan>
                )}
              </text>
            </>
          );

          return href ? (
            <a
              key={id}
              href={href}
              className="transition-opacity hover:opacity-85 focus-visible:outline-none"
            >
              {sectorContent}
            </a>
          ) : (
            <g key={id}>{sectorContent}</g>
          );
        })}

        {/* Subtle dashed ring marking the NIS everyday target ("Středně pokročilá") */}
        <circle
          cx={CX}
          cy={CY}
          r={NIS_TARGET_R}
          fill="none"
          stroke="var(--color-accent-strong)"
          strokeOpacity={0.55}
          strokeWidth={1.5}
          strokeDasharray="4 4"
          className="pointer-events-none"
        />
      </svg>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-line pt-4 text-sm text-ink-muted">
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5">
          {LEVEL_LEGEND.map((item) => (
            <span key={item.rank} className="inline-flex items-center gap-1.5">
              <span
                aria-hidden
                className="inline-block size-3.5 rounded-sm border border-line"
                style={{ backgroundColor: "var(--color-accent)", opacity: item.opacity }}
              />
              <span>
                {item.rank} {item.label}
              </span>
            </span>
          ))}
        </div>
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden
            className="inline-block w-5 border-t-2 border-dashed border-accent-strong"
          />
          <span>Cíl pro běžnou práci v NIS (Středně pokročilá)</span>
        </span>
        {hasBefore && (
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden
              className="inline-block w-5 border-t-2 border-dashed border-ink/65"
            />
            <span>Minulý pokus</span>
          </span>
        )}
      </div>
    </div>
  );
}
