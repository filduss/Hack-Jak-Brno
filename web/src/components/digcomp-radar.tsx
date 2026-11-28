// Five-spoke DigComp 3.0 radial profile chart (0–100 % scale) for admin aggregate views.
// Pure Server Component: no client JS, works in print, never hides data behind hover.
import { AREAS } from "@/assessment/areas";
import type { AreaId } from "@/assessment/types";
import {
  AREA_LABEL_LINES,
  areaCalloutLayout,
  CX,
  CY,
  polarPoint,
  radarPolygonPoints,
  spokeAngleDeg,
  VIEW_H,
  VIEW_W,
} from "./digcomp-chart-geometry";

const MAX_R = 128;
const GRID_TICKS = [25, 50, 75, 100] as const;

export type DigCompRadarProps = {
  values: Partial<Record<AreaId, number>>;
  seriesLabel: string;
  before?: Partial<Record<AreaId, number>>;
  beforeLabel?: string;
  targetPct?: number;
  targetLabel?: string;
  metricDescription: string;
};

export function DigCompRadar({
  values,
  seriesLabel,
  before,
  beforeLabel,
  targetPct,
  targetLabel,
  metricDescription,
}: DigCompRadarProps) {
  const orderedValues = AREAS.map(({ id }) => values[id]);
  const allCurrentPresent = orderedValues.every((v) => v !== undefined);
  const currentPolygon = allCurrentPresent
    ? radarPolygonPoints(
        CX,
        CY,
        MAX_R,
        orderedValues.map((v) => (v ?? 0) / 100),
      )
    : null;

  const orderedBefore = before ? AREAS.map(({ id }) => before[id]) : undefined;
  const hasAnyBefore = Boolean(orderedBefore?.some((v) => v !== undefined));
  const allBeforePresent = Boolean(orderedBefore && orderedBefore.every((v) => v !== undefined));
  const beforePolygon =
    allBeforePresent && orderedBefore
      ? radarPolygonPoints(
          CX,
          CY,
          MAX_R,
          orderedBefore.map((v) => (v ?? 0) / 100),
        )
      : null;

  const clampedTarget =
    targetPct !== undefined ? Math.max(0, Math.min(100, targetPct)) : undefined;

  const ariaSummary = AREAS.map(({ id, nameCs }) => {
    const cur = values[id];
    const prev = before?.[id];
    const curText = cur === undefined ? "neměřeno" : `${cur} %`;
    const prevText = prev !== undefined && beforeLabel ? ` (${beforeLabel}: ${prev} %)` : "";
    return `${id}. ${nameCs}: ${curText}${prevText}`;
  }).join("; ");
  const targetAria =
    clampedTarget !== undefined && targetLabel ? `; ${targetLabel}: ${clampedTarget} %` : "";

  return (
    <div className="mt-3">
      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        role="img"
        aria-label={`Profil oblastí DigComp 3.0 (${metricDescription}): ${ariaSummary}${targetAria}`}
        className="mx-auto block h-auto w-full max-w-[33rem]"
      >
        {/* Concentric percentage guide rings */}
        {GRID_TICKS.map((tick) => {
          const r = (tick / 100) * MAX_R;
          return (
            <g key={tick}>
              <circle
                cx={CX}
                cy={CY}
                r={r}
                fill="none"
                stroke="var(--color-line)"
                strokeWidth={tick === 100 ? 1.25 : 1}
              />
              <text
                x={CX + 4}
                y={CY - r + 11}
                fontSize={10}
                fill="var(--color-ink-muted)"
              >
                {tick} %
              </text>
            </g>
          );
        })}

        {/* Five radial spoke lines */}
        {AREAS.map(({ id }, index) => {
          const end = polarPoint(CX, CY, MAX_R, spokeAngleDeg(index));
          return (
            <line
              key={id}
              x1={CX}
              y1={CY}
              x2={end.x}
              y2={end.y}
              stroke="var(--color-line)"
              strokeWidth={1}
            />
          );
        })}

        {/* Optional target reference circle (e.g. EMRAM next-stage threshold) */}
        {clampedTarget !== undefined && (
          <circle
            cx={CX}
            cy={CY}
            r={(clampedTarget / 100) * MAX_R}
            fill="none"
            stroke="var(--color-attention)"
            strokeWidth={2}
            strokeDasharray="6 4"
          />
        )}

        {/* Previous round comparison polygon or per-spoke dots */}
        {beforePolygon ? (
          <polygon
            points={beforePolygon}
            fill="none"
            stroke="var(--color-line-strong)"
            strokeWidth={2}
            strokeDasharray="5 4"
            strokeLinejoin="round"
          />
        ) : null}
        {hasAnyBefore &&
          AREAS.map(({ id }, index) => {
            const v = before?.[id];
            if (v === undefined) return null;
            const pt = polarPoint(CX, CY, (Math.max(0, Math.min(100, v)) / 100) * MAX_R, spokeAngleDeg(index));
            return (
              <circle
                key={`prev-${id}`}
                cx={pt.x}
                cy={pt.y}
                r={4}
                fill="var(--color-surface)"
                stroke="var(--color-line-strong)"
                strokeWidth={2}
              />
            );
          })}

        {/* Current series polygon, or spoke segments when fewer than 5 areas are measured */}
        {currentPolygon ? (
          <polygon
            points={currentPolygon}
            fill="var(--color-accent)"
            fillOpacity={0.18}
            stroke="var(--color-accent)"
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
        ) : (
          AREAS.map(({ id }, index) => {
            const v = values[id];
            if (v === undefined) return null;
            const pt = polarPoint(CX, CY, (Math.max(0, Math.min(100, v)) / 100) * MAX_R, spokeAngleDeg(index));
            return (
              <line
                key={`seg-${id}`}
                x1={CX}
                y1={CY}
                x2={pt.x}
                y2={pt.y}
                stroke="var(--color-accent)"
                strokeWidth={4}
                strokeLinecap="round"
              />
            );
          })
        )}

        {/* Current vertex markers + perimeter badges, labels and values */}
        {AREAS.map(({ id }, index) => {
          const v = values[id];
          const prev = before?.[id];
          const delta = v !== undefined && prev !== undefined ? v - prev : 0;
          const pt =
            v !== undefined
              ? polarPoint(CX, CY, (Math.max(0, Math.min(100, v)) / 100) * MAX_R, spokeAngleDeg(index))
              : null;
          const layout = areaCalloutLayout(index, MAX_R);
          const titleLines = AREA_LABEL_LINES[id];

          return (
            <g key={id}>
              {pt && (
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={5}
                  fill="var(--color-accent)"
                  stroke="var(--color-surface)"
                  strokeWidth={2}
                />
              )}

              <circle
                cx={layout.badge.x}
                cy={layout.badge.y}
                r={11}
                fill={v !== undefined ? "var(--color-accent-soft)" : "var(--color-canvas)"}
                stroke={v !== undefined ? "var(--color-accent)" : "var(--color-line-strong)"}
                strokeWidth={1.5}
              />
              <text
                x={layout.badge.x}
                y={layout.badge.y + 4}
                textAnchor="middle"
                fontSize={12}
                fontWeight={700}
                fill={v !== undefined ? "var(--color-accent)" : "var(--color-ink-muted)"}
              >
                {id}
              </text>

              <text
                x={layout.labelX}
                y={layout.labelY}
                textAnchor={layout.anchor}
                fontSize={12.5}
                fontWeight={600}
                fill="var(--color-ink)"
              >
                {titleLines.map((line, li) => (
                  <tspan key={line} x={layout.labelX} dy={li === 0 ? 0 : 15.5}>
                    {line}
                  </tspan>
                ))}
                <tspan
                  x={layout.labelX}
                  dy={layout.valueDy}
                  fontSize={13.5}
                  fontWeight={700}
                  fill={v !== undefined ? "var(--color-accent)" : "var(--color-ink-muted)"}
                >
                  {v === undefined ? "–" : `${v} %`}
                </tspan>
                {delta !== 0 && (
                  <tspan
                    x={layout.labelX}
                    dy={14}
                    fontSize={11}
                    fontWeight={500}
                    fill={delta > 0 ? "var(--color-ok)" : "var(--color-attention)"}
                  >
                    {delta > 0 ? `+${delta} p. b.` : `−${-delta} p. b.`}
                  </tspan>
                )}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Legend */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-line pt-3 text-sm text-ink-muted">
        <span className="inline-flex items-center gap-2 text-ink">
          <span aria-hidden className="inline-block size-3.5 rounded-sm bg-accent" />
          <span className="font-medium">{seriesLabel}</span>
        </span>
        {hasAnyBefore && beforeLabel && (
          <span className="inline-flex items-center gap-2">
            <span aria-hidden className="inline-block w-5 border-t-2 border-dashed border-line-strong" />
            <span>{beforeLabel}</span>
          </span>
        )}
        {clampedTarget !== undefined && targetLabel && (
          <span className="inline-flex items-center gap-2 text-attention">
            <span aria-hidden className="inline-block w-5 border-t-2 border-dashed border-attention" />
            <span className="font-medium">{targetLabel}</span>
          </span>
        )}
      </div>
    </div>
  );
}
