"use client";
import { useEffect, useState } from "react";
import { AppBar, AppBody, MobileApp, Section, SwitchRow } from "../../mock-mobile";
import { Highlight } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { initialState, score, type Settings, type State } from "./score";
import { VARIANTS } from "./variants";

export default function MobileComponent({ variant, report, disabled, helpActive }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(initialState);
  const x = state.settings;

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const change = (patch: Partial<Settings>) => {
    if (disabled) return;
    setState((s) => ({
      settings: { ...s.settings, ...patch },
      methods: s.methods.includes("mobile") ? s.methods : [...s.methods, "mobile"],
    }));
  };

  const stepZoom = (delta: number) => {
    const next = Math.max(80, Math.min(200, x.zoom + delta));
    change({ zoom: next });
  };

  const previewClass = x.dark
    ? "bg-slate-900 text-slate-100 border-slate-700"
    : x.night
      ? "bg-amber-50 text-amber-950 border-amber-200"
      : "bg-white text-slate-900 border-slate-200";

  return (
    <MobileApp>
      <AppBar title="Nastavení" subtitle="Přizpůsobení telefonu" />
      <AppBody>
        <div className="p-4 pb-0">
          <div className="rounded-xl border border-amber-300 bg-amber-100 p-3 text-sm text-amber-950">
            <p className="font-semibold">Vzkaz od kolegyně:</p>
            <p className="mt-0.5 leading-snug">{v.note}</p>
          </div>
          <div className={`mt-3 rounded-xl border p-3 transition-colors ${previewClass}`}>
            <p className="font-medium" style={{ fontSize: `${Math.round((15 * x.zoom) / 100)}px` }}>
              Ošetřovatelský plán – ukázka zobrazení {x.dictation ? "· diktování zapnuto" : ""}
            </p>
          </div>
        </div>

        <Section title="Zobrazení">
          <Highlight active={helpActive && v.need === "zoom"} label="Zvětšit" badgeSide="right">
            <div className="flex min-h-14 items-center justify-between gap-3 px-4 py-2.5">
              <div>
                <p className="text-base font-medium text-slate-900">Velikost textu</p>
                <p className="text-sm text-slate-600">{x.zoom} %</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Zmenšit text"
                  disabled={disabled || x.zoom <= 80}
                  onClick={() => stepZoom(-25)}
                  className="inline-flex size-11 items-center justify-center rounded-xl border border-slate-300 bg-slate-50 text-xl font-semibold text-slate-900 active:bg-slate-200 disabled:opacity-40"
                >
                  −
                </button>
                <button
                  type="button"
                  aria-label="Zvětšit text"
                  disabled={disabled || x.zoom >= 200}
                  onClick={() => stepZoom(25)}
                  className="inline-flex size-11 items-center justify-center rounded-xl border border-slate-300 bg-slate-50 text-xl font-semibold text-slate-900 active:bg-slate-200 disabled:opacity-40"
                >
                  +
                </button>
              </div>
            </div>
          </Highlight>

          <Highlight active={helpActive && v.need === "glare"} label="Zapněte" badgeSide="right">
            <div>
              <SwitchRow label="Tmavý režim" checked={x.dark} disabled={disabled} onChange={(dark) => change({ dark })} />
              <SwitchRow label="Noční světlo" checked={x.night} disabled={disabled} onChange={(night) => change({ night })} />
            </div>
          </Highlight>
        </Section>

        <Section title="Psaní">
          <Highlight active={helpActive && v.need === "dictation"} label="Zapněte" badgeSide="right">
            <SwitchRow
              label="Diktování"
              description="Převod řeči na text"
              checked={x.dictation}
              disabled={disabled}
              onChange={(dictation) => change({ dictation })}
            />
          </Highlight>
        </Section>

        <Section title="Ostatní">
          <SwitchRow label="Zvuk oznámení" checked={x.sound} disabled={disabled} onChange={(sound) => change({ sound })} />
          <SwitchRow
            label="Automatický jas"
            checked={x.autoBrightness}
            disabled={disabled}
            onChange={(autoBrightness) => change({ autoBrightness })}
          />
        </Section>
      </AppBody>
    </MobileApp>
  );
}
