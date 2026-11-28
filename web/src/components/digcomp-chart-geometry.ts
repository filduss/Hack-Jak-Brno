// Pure polar geometry for DigComp 3.0 five-area SVG charts (wheel + radial profile).
import type { AreaId } from "@/assessment/types";

export const VIEW_W = 560;
export const VIEW_H = 440;
export const CX = 280;
export const CY = 222;
export const SPOKE_COUNT = 5;

export const AREA_LABEL_LINES: Record<AreaId, string[]> = {
  1: ["Práce s informacemi"],
  2: ["Komunikace", "a spolupráce"],
  3: ["Tvorba", "dokumentů"],
  4: ["Bezpečnost"],
  5: ["Řešení", "problémů"],
};

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** Angle in degrees for spoke `index` (0..4), starting at top (-90°) and moving clockwise. */
export function spokeAngleDeg(index: number): number {
  return -90 + index * (360 / SPOKE_COUNT);
}

/** Converts polar coordinates (angle in degrees) to SVG cartesian coordinates rounded to 2 decimals. */
export function polarPoint(cx: number, cy: number, radius: number, angleDeg: number): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: round2(cx + radius * Math.cos(rad)),
    y: round2(cy + radius * Math.sin(rad)),
  };
}

/** SVG path for a concentric annular wedge between `innerR` and `outerR` from `startDeg` to `endDeg`. */
export function annularSectorPath(
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  startDeg: number,
  endDeg: number,
): string {
  const p0 = polarPoint(cx, cy, outerR, startDeg);
  const p1 = polarPoint(cx, cy, outerR, endDeg);
  const p2 = polarPoint(cx, cy, innerR, endDeg);
  const p3 = polarPoint(cx, cy, innerR, startDeg);
  const largeArc = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
  return [
    `M ${p0.x} ${p0.y}`,
    `A ${round2(outerR)} ${round2(outerR)} 0 ${largeArc} 1 ${p1.x} ${p1.y}`,
    `L ${p2.x} ${p2.y}`,
    `A ${round2(innerR)} ${round2(innerR)} 0 ${largeArc} 0 ${p3.x} ${p3.y}`,
    "Z",
  ].join(" ");
}

/** SVG open arc path at `radius` from `startDeg` to `endDeg`. */
export function arcPath(cx: number, cy: number, radius: number, startDeg: number, endDeg: number): string {
  const p0 = polarPoint(cx, cy, radius, startDeg);
  const p1 = polarPoint(cx, cy, radius, endDeg);
  const largeArc = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
  return `M ${p0.x} ${p0.y} A ${round2(radius)} ${round2(radius)} 0 ${largeArc} 1 ${p1.x} ${p1.y}`;
}

/** Space-separated `x,y` vertex string for a 5-spoke radar `<polygon>`, given normalized values in [0, 1]. */
export function radarPolygonPoints(cx: number, cy: number, maxR: number, values0to1: number[]): string {
  return values0to1
    .map((v, i) => {
      const clamped = Math.max(0, Math.min(1, v));
      const pt = polarPoint(cx, cy, clamped * maxR, spokeAngleDeg(i));
      return `${pt.x},${pt.y}`;
    })
    .join(" ");
}

export type CalloutLayout = {
  badge: { x: number; y: number };
  labelX: number;
  labelY: number;
  anchor: "middle" | "start" | "end";
  valueDy: number;
};

/**
 * Badge and label placement around the perimeter of a five-area chart (`outerR`),
 * tuned so Czech labels and values stay inside `0..VIEW_W × 0..VIEW_H` without clipping.
 */
export function areaCalloutLayout(index: number, outerR: number): CalloutLayout {
  const angle = spokeAngleDeg(index);
  const badge = polarPoint(CX, CY, outerR + 15, angle);

  switch (index) {
    case 0:
      return {
        badge,
        labelX: CX,
        labelY: round2(badge.y - 47),
        anchor: "middle",
        valueDy: 19,
      };
    case 1:
      return {
        badge,
        labelX: round2(badge.x + 16),
        labelY: round2(badge.y - 12),
        anchor: "start",
        valueDy: 18,
      };
    case 2:
      return {
        badge,
        labelX: round2(badge.x + 15),
        labelY: round2(badge.y - 4),
        anchor: "start",
        valueDy: 18,
      };
    case 3:
      return {
        badge,
        labelX: round2(badge.x - 15),
        labelY: round2(badge.y - 4),
        anchor: "end",
        valueDy: 18,
      };
    default:
      return {
        badge,
        labelX: round2(badge.x - 16),
        labelY: round2(badge.y - 12),
        anchor: "end",
        valueDy: 18,
      };
  }
}
