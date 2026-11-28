"use client";
import { useContext, useEffect, useState } from "react";
import { FrameScaleContext, Highlight, MenuBar, NisWindow, Screen, SettingsPanel, Slider, Toggle } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { initialState, score, type Settings, type State } from "./score";
import { VARIANTS } from "./variants";

type Method = State["methods"][number];

export default function Component({ variant, report, disabled, helpActive }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(initialState);
  const [panelOpen, setPanelOpen] = useState(false);
  const x = state.settings;

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const change = (patch: Partial<Settings>, method: Method) => {
    if (disabled) return;
    setState((s) => ({
      settings: { ...s.settings, ...patch },
      methods: s.methods.includes(method) ? s.methods : [...s.methods, method],
    }));
  };

  // Ctrl + / Ctrl − / Ctrl 0. The frame element holds focus, so listen there (not on a child).
  const { frame } = useContext(FrameScaleContext);
  useEffect(() => {
    if (!frame || disabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const zoomTo = (f: (z: number) => number) => {
        e.preventDefault(); // do not zoom the browser page
        setState((s) => ({
          settings: { ...s.settings, zoom: f(s.settings.zoom) },
          methods: s.methods.includes("shortcut") ? s.methods : [...s.methods, "shortcut"],
        }));
      };
      if (e.key === "+" || e.key === "=") zoomTo((z) => Math.min(200, z + 10));
      else if (e.key === "-") zoomTo((z) => Math.max(80, z - 10));
      else if (e.key === "0") zoomTo(() => 100);
    };
    frame.addEventListener("keydown", onKeyDown);
    return () => frame.removeEventListener("keydown", onKeyDown);
  }, [frame, disabled]);

  const theme = x.dark ? "dark" : x.night ? "night" : "light";
  const menuHelp = helpActive && v.need === "zoom";

  return (
    <Screen>
      <div className="absolute inset-0">
        <NisWindow
          title="NIS – Ošetřovatelský plán"
          fontScale={x.zoom / 100}
          theme={theme}
          highContrast={x.highContrast}
          menu={
            <div data-help-id="menu-zobrazit" className="relative">
              <Highlight active={menuHelp} label="Lupa">
                <MenuBar
                  menus={[
                    { id: "file", label: "Soubor", items: [{ id: "x", label: "Tisk" }] },
                    {
                      id: "view",
                      label: "Zobrazit",
                      items: [
                        { id: "zoom100", label: "Lupa 100 %", checked: x.zoom === 100 },
                        { id: "zoom125", label: "Lupa 125 %", checked: x.zoom === 125 },
                        { id: "zoom150", label: "Lupa 150 %", checked: x.zoom === 150 },
                        { id: "zoom200", label: "Lupa 200 %", checked: x.zoom === 200 },
                        { id: "dark", label: "Tmavý režim", checked: x.dark },
                      ],
                    },
                  ]}
                  onSelect={(_m, id) => {
                    if (id.startsWith("zoom")) change({ zoom: Number(id.slice(4)) }, "menu");
                    else if (id === "dark") change({ dark: !x.dark }, "menu");
                  }}
                />
              </Highlight>
            </div>
          }
          titleExtra={
            <Highlight active={helpActive && !panelOpen} label="Nastavení" className="h-9">
              <button
                type="button"
                data-help-id="gear"
                aria-label="Nastavení zobrazení"
                onClick={() => setPanelOpen((o) => !o)}
                className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
              >
                Nastavení
              </button>
            </Highlight>
          }
        >
          <div className="pr-3 pl-1">
            <h3 className="font-semibold">Ošetřovatelský plán – pacient P-48213</h3>
            <p>Ranní toaleta, kontrola vitálních funkcí každé 4 hodiny, podání léků dle ordinace, mobilizace s dopomocí.</p>
            <p className="mt-2">Dieta: diabetická 9, příjem tekutin 1,5 l.</p>
            <label className="mt-3 block">
              <span className="font-medium">Poznámka</span>
              <div className="flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 px-3">
                {x.dictation && <span className="font-medium opacity-80">Diktování zapnuto</span>}
              </div>
            </label>
          </div>
          <div
            role="note"
            className="absolute top-14 right-6 z-10 w-52 rotate-2 bg-yellow-200 p-3 text-[15px] text-slate-900 shadow-lg"
          >
            {v.note}
          </div>
          {panelOpen && (
            <div className="absolute top-0 right-0 z-20 h-full w-[330px] overflow-auto bg-white p-3 text-[15px] text-slate-900 shadow-2xl">
              <SettingsPanel title="Nastavení zobrazení">
                <Highlight active={helpActive && v.need === "zoom"} label="Velikost">
                  <Slider data-help-id="set-zoom" label="Velikost textu" min={80} max={200} step={5} value={x.zoom} unit=" %" onChange={(zoom) => change({ zoom }, "panel")} />
                </Highlight>
                <Highlight active={helpActive && v.need === "glare"} label="Zapnout">
                  <Toggle data-help-id="set-dark" label="Tmavý režim" checked={x.dark} onChange={(dark) => change({ dark }, "panel")} />
                </Highlight>
                <Highlight active={helpActive && v.need === "glare"} label="nebo zapnout">
                  <Toggle data-help-id="set-night" label="Noční světlo" description="teplejší barvy" checked={x.night} onChange={(night) => change({ night }, "panel")} />
                </Highlight>
                <Highlight active={helpActive && v.need === "dictation"} label="Zapnout">
                  <Toggle data-help-id="set-dictation" label="Diktování" description="převod řeči na text" checked={x.dictation} onChange={(dictation) => change({ dictation }, "panel")} />
                </Highlight>
                <Toggle label="Vysoký kontrast" checked={x.highContrast} onChange={(highContrast) => change({ highContrast }, "panel")} />
              </SettingsPanel>
              <button type="button" className="mt-3 min-h-11 w-full rounded border-2 border-slate-500 text-base" onClick={() => setPanelOpen(false)}>
                Zavřít panel
              </button>
            </div>
          )}
        </NisWindow>
      </div>
    </Screen>
  );
}
