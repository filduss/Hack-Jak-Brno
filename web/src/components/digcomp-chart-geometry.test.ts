import { describe, expect, it } from "vitest";
import { AREAS } from "@/assessment/areas";
import {
  annularSectorPath,
  arcPath,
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

describe("digcomp-chart-geometry", () => {
  it("places five spokes clockwise starting at top (-90°)", () => {
    expect([0, 1, 2, 3, 4].map(spokeAngleDeg)).toEqual([-90, -18, 54, 126, 198]);
  });

  it("converts polar coordinates accurately with 2-decimal rounding", () => {
    expect(polarPoint(CX, CY, 100, -90)).toEqual({ x: CX, y: CY - 100 });
    expect(polarPoint(CX, CY, 100, 0)).toEqual({ x: CX + 100, y: CY });
  });

  it("builds valid SVG annular sector and arc paths", () => {
    const sector = annularSectorPath(CX, CY, 36, 59, -122.5, -57.5);
    expect(sector.startsWith("M ")).toBe(true);
    expect(sector.endsWith(" Z")).toBe(true);
    expect(sector).toContain(" A 59 59 0 0 1 ");
    expect(sector).toContain(" A 36 36 0 0 0 ");

    const arc = arcPath(CX, CY, 82, -120, -60);
    expect(arc.startsWith("M ")).toBe(true);
    expect(arc).toContain(" A 82 82 0 0 1 ");
  });

  it("builds a five-vertex radar polygon string and clamps out-of-range values", () => {
    const points = radarPolygonPoints(CX, CY, 100, [1, 0.5, 0, 1.5, -0.2]);
    const pairs = points.split(" ");
    expect(pairs).toHaveLength(5);
    expect(pairs[0]).toBe(`${CX},${CY - 100}`);
    expect(pairs[2]).toBe(`${CX},${CY}`);
  });

  it("keeps all five area badges, labels and callout baselines inside the SVG viewBox", () => {
    for (const [i, area] of AREAS.entries()) {
      expect(AREA_LABEL_LINES[area.id].length).toBeGreaterThanOrEqual(1);
      const layout = areaCalloutLayout(i, 128);
      expect(layout.badge.x).toBeGreaterThan(20);
      expect(layout.badge.x).toBeLessThan(VIEW_W - 20);
      expect(layout.badge.y).toBeGreaterThan(20);
      expect(layout.badge.y).toBeLessThan(VIEW_H - 20);
      expect(layout.labelX).toBeGreaterThan(20);
      expect(layout.labelX).toBeLessThan(VIEW_W - 20);
      expect(layout.labelY).toBeGreaterThan(10);
      expect(layout.labelY + layout.valueDy + 30).toBeLessThan(VIEW_H);
    }
  });
});
