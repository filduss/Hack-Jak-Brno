"use client";
// Tiny SVG chart for A3-L4 (bar / line / pie). No chart library on purpose.
import type { ReactNode } from "react";

export type ChartType = "bar" | "line" | "pie";

interface MiniChartProps {
  data: { label: string; value: number }[];
  type: ChartType;
  yMin: number | "auto";
  sortByValue: boolean;
  title: string;
  showValues: boolean;
  width: number;
  height: number;
  unit?: string;
  responsive?: boolean;
}

const COLORS = ["#1d4ed8", "#b45309", "#047857", "#7e22ce", "#be123c", "#0e7490"];

/** `auto` for bar/line = floor(min × 0.95 / 5) × 5 (reproduces the typical truncated default). */
export function autoBaseline(values: number[]): number {
  return Math.floor((Math.min(...values) * 0.95) / 5) * 5;
}

export function MiniChart({ data, type, yMin, sortByValue, title, showValues, width, height, unit, responsive = false }: MiniChartProps) {
  const rows = sortByValue ? [...data].sort((a, b) => b.value - a.value) : data;
  const values = rows.map((r) => r.value);
  const max = Math.max(...values);
  const base = yMin === "auto" ? autoBaseline(values) : yMin;
  const top = Math.ceil(max / 5) * 5 + (type === "bar" || type === "line" ? 0 : 0);
  const m = { l: 56, r: 16, t: 44, b: 34 };
  const w = width - m.l - m.r;
  const h = height - m.t - m.b;
  const y = (v: number) => m.t + h - ((v - base) / (top - base || 1)) * h;
  const ticks = [0, 1, 2, 3].map((i) => base + ((top - base) * i) / 3);
  const slot = w / rows.length;

  let body: ReactNode;
  if (type === "pie") {
    const total = values.reduce((a, b) => a + b, 0);
    const cx = width / 2 - 60;
    const cy = m.t + h / 2;
    const r = Math.min(h, w) / 2 - 6;
    const angles = rows.reduce<number[]>((acc, row) => [...acc, acc[acc.length - 1] + (row.value / total) * Math.PI * 2], [-Math.PI / 2]);
    body = (
      <>
        {rows.map((row, i) => {
          const a0 = angles[i];
          const a1 = angles[i + 1];
          const large = a1 - a0 > Math.PI ? 1 : 0;
          const d = `M${cx},${cy} L${cx + r * Math.cos(a0)},${cy + r * Math.sin(a0)} A${r},${r} 0 ${large} 1 ${cx + r * Math.cos(a1)},${cy + r * Math.sin(a1)} Z`;
          return <path key={row.label} d={d} fill={COLORS[i % COLORS.length]} stroke="#fff" strokeWidth={2} />;
        })}
        {rows.map((row, i) => (
          <g key={row.label} transform={`translate(${width - 130}, ${m.t + 8 + i * 22})`}>
            <rect width={12} height={12} fill={COLORS[i % COLORS.length]} />
            <text x={18} y={11} fontSize={12}>
              {row.label}: {Math.round((row.value / total) * 100)} %
            </text>
          </g>
        ))}
      </>
    );
  } else {
    body = (
      <>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={m.l} x2={width - m.r} y1={y(t)} y2={y(t)} stroke="#cbd5e1" />
            <text x={m.l - 6} y={y(t) + 4} fontSize={11} textAnchor="end">
              {Math.round(t)}
            </text>
          </g>
        ))}
        <text x={14} y={m.t + h / 2} fontSize={11} transform={`rotate(-90 14 ${m.t + h / 2})`} textAnchor="middle">
          {unit}
        </text>
        {type === "bar" &&
          rows.map((row, i) => (
            <g key={row.label}>
              <rect x={m.l + slot * i + slot * 0.2} width={slot * 0.6} y={y(row.value)} height={Math.max(0, y(base) - y(row.value))} fill="#1d4ed8" />
              {showValues && (
                <text x={m.l + slot * i + slot / 2} y={y(row.value) - 4} fontSize={11} textAnchor="middle">
                  {row.value}
                </text>
              )}
            </g>
          ))}
        {type === "line" && (
          <>
            <polyline fill="none" stroke="#1d4ed8" strokeWidth={3} points={rows.map((row, i) => `${m.l + slot * i + slot / 2},${y(row.value)}`).join(" ")} />
            {rows.map((row, i) => (
              <g key={row.label}>
                <circle cx={m.l + slot * i + slot / 2} cy={y(row.value)} r={4} fill="#1d4ed8" />
                {showValues && (
                  <text x={m.l + slot * i + slot / 2} y={y(row.value) - 8} fontSize={11} textAnchor="middle">
                    {row.value}
                  </text>
                )}
              </g>
            ))}
          </>
        )}
        {rows.map((row, i) => (
          <text key={row.label} x={m.l + slot * i + slot / 2} y={height - 12} fontSize={12} textAnchor="middle">
            {row.label}
          </text>
        ))}
        <text x={m.l - 6} y={height - 12} fontSize={10} textAnchor="end" fill="#475569">
          od {Math.round(base)}
        </text>
      </>
    );
  }

  return (
    <svg
      role="img"
      aria-label={title}
      width={responsive ? undefined : width}
      height={responsive ? undefined : height}
      viewBox={`0 0 ${width} ${height}`}
      className={responsive ? "h-auto w-full max-w-full bg-white" : "bg-white"}
    >
      <text x={width / 2} y={24} fontSize={15} fontWeight={700} textAnchor="middle">
        {title}
      </text>
      {body}
    </svg>
  );
}
