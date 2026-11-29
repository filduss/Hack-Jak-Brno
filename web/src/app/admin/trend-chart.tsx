"use client";

import { useState } from "react";

// One area across rounds: columns on a fixed 0–100 % scale, oldest left, newest right.
// Emphasis form: the newest round in the accent, earlier rounds in gray. Hover or keyboard focus
// shows the value; each column also carries it as its accessible name. The newest and previous values
// are written out in the meters above the charts.

export type TrendPoint = { label: string; value: number | undefined };

const TICKS = [100, 50, 0];

export function TrendChart({ area, points }: { area: string; points: TrendPoint[] }) {
  const [active, setActive] = useState<number | null>(null);
  const last = points.length - 1;

  return (
    <div className="mt-5 grid grid-cols-[2.6rem_1fr] gap-x-2">
      {/* y axis ticks */}
      <div className="relative h-52" aria-hidden>
        {TICKS.map((t) => (
          <span
            key={t}
            className="absolute right-0 -translate-y-1/2 text-xs text-ink-muted tabular-nums"
            style={{ top: `${100 - t}%` }}
          >
            {t} %
          </span>
        ))}
      </div>

      {/* plot */}
      <div className="relative h-52">
        {TICKS.map((t) => (
          <div key={t} aria-hidden className="absolute inset-x-0 h-px bg-line" style={{ top: `${100 - t}%` }} />
        ))}
        <div className="absolute inset-0 flex">
          {points.map((p, i) => {
            const text = `${p.label}: ${p.value === undefined ? "neměřeno" : `${p.value} %`}`;
            return (
              <div
                key={i}
                role="img"
                tabIndex={0}
                aria-label={`${area}, ${text}`}
                onPointerEnter={() => setActive(i)}
                onPointerLeave={() => setActive(null)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                className="relative flex h-full flex-1 items-end justify-center rounded-md outline-offset-0 focus-visible:outline-2"
              >
                {p.value !== undefined && p.value > 0 && (
                  <div
                    className={`w-full max-w-6 rounded-t-[4px] transition-opacity ${
                      i === last ? "bg-accent" : "bg-line-strong"
                    } ${active === i ? "opacity-80" : ""}`}
                    style={{ height: `${p.value}%` }}
                  />
                )}
                {active === i && (
                  <div
                    aria-hidden
                    className="pointer-events-none absolute bottom-full z-10 mb-2 w-max max-w-40 rounded-xl border border-line bg-surface px-3 py-2 text-center shadow-sm"
                  >
                    <span className="block text-base font-semibold tabular-nums">
                      {p.value === undefined ? "–" : `${p.value} %`}
                    </span>
                    <span className="block text-sm text-ink-muted">{p.label}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* x axis: round names */}
      <div />
      <div className="mt-2 flex" aria-hidden>
        {points.map((p, i) => (
          <span
            key={i}
            className={`flex-1 px-0.5 text-center text-sm leading-tight break-words ${
              i === last ? "font-medium text-ink" : "text-ink-muted"
            }`}
          >
            {p.label}
          </span>
        ))}
      </div>
    </div>
  );
}
