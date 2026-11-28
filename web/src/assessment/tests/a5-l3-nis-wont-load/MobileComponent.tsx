"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActionSheet,
  AppBody,
  BottomSheet,
  ListRow,
  MobileApp,
  OptionSheet,
  PrimaryButton,
  Segmented,
  StatusStrip,
  SwitchRow,
  Toast,
  type SheetOption,
} from "../../mock-mobile";
import { Highlight } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { useAutoComplete } from "../_shared";
import { step, type LogicAction } from "./logic";
import { initialState, isFixed, score, type State, type Wifi } from "./score";
import { CORRECT_CLOCK, VARIANTS } from "./variants";

const NETWORKS: SheetOption[] = [
  { value: "FN-ZAMESTNANCI", label: "FN-ZAMESTNANCI", note: "zabezpečená, účet FN", helpId: "connect-FN-ZAMESTNANCI" },
  { value: "FN-HOST", label: "FN-HOST", note: "pro návštěvy" },
  { value: "Kavarna-Free", label: "Kavarna-Free", note: "otevřená" },
];

export default function MobileComponent({ variant, report, complete, disabled, helpActive }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(() => initialState(v));
  const [tab, setTab] = useState<"nis" | "intranet">("nis");
  const [sheet, setSheet] = useState<null | "quick" | "wifi" | "clock" | "menu" | "helpdesk">(null);
  const [spinner, setSpinner] = useState(false);
  const [blink, setBlink] = useState(false);
  const [toast, setToast] = useState("");
  const timers = useRef<number[]>([]);

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);
  useEffect(() => {
    const t = timers.current;
    return () => t.forEach((x) => window.clearTimeout(x));
  }, []);
  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const dispatch = useCallback((action: LogicAction) => setState((s) => step(s, action)), []);
  const env = state.env;
  const fixed = isFixed(env);

  useEffect(() => {
    if (!fixed || state.nisLoaded || disabled) return;
    const t = window.setTimeout(() => dispatch({ type: "nisLoaded" }), 1000);
    return () => window.clearTimeout(t);
  }, [fixed, state.nisLoaded, disabled, dispatch]);

  useAutoComplete(state.nisLoaded, [], complete, 600);

  const reload = () => {
    if (disabled) return;
    dispatch({ type: "reload" });
    if (fixed) later(() => dispatch({ type: "nisLoaded" }), 600);
    else {
      setBlink(true);
      later(() => setBlink(false), 250);
    }
  };

  const intranetOk = fixed || v.intranetWorks;
  const clockLabel = env.clockAuto ? CORRECT_CLOCK : v.wrongClock;
  const shortClock = clockLabel.replace(/\s{2,}/g, " · ");

  return (
    <MobileApp>
      <Highlight active={helpActive && sheet === null} label={v.cause === "clock" ? "čas!" : "síť"} badgeSide="right">
        <StatusStrip
          time={shortClock}
          wifi={!env.airplane && env.wifi ? env.wifi : false}
          airplane={env.airplane}
          onTap={() => !disabled && setSheet("quick")}
        />
      </Highlight>

      <div className="shrink-0 space-y-2 border-b border-slate-200 bg-white px-3 py-2.5">
        <div className="flex items-center gap-1.5">
          <div className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-700 truncate">
            {tab === "nis" ? "https://nis.fnbrno.cz" : "https://intranet.fnbrno.cz"}
          </div>
          <button
            type="button"
            aria-label="Obnovit stránku"
            disabled={disabled}
            onClick={reload}
            className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-slate-800 active:bg-slate-100"
          >
            Obnovit
          </button>
          <button
            type="button"
            aria-label="Nabídka prohlížeče"
            disabled={disabled}
            onClick={() => setSheet("menu")}
            className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-slate-800 active:bg-slate-100"
          >
            Menu
          </button>
        </div>
        <Segmented
          value={tab}
          onChange={(next) => {
            if (disabled) return;
            setTab(next as "nis" | "intranet");
            if (next === "intranet") dispatch({ type: "intranetTab" });
          }}
          options={[
            { value: "nis", label: "NIS" },
            { value: "intranet", label: "Intranet" },
          ]}
        />
      </div>

      <AppBody padded>
        {spinner ? (
          <div className="flex h-full items-center justify-center text-lg font-medium text-slate-700">Restartování prohlížeče…</div>
        ) : tab === "nis" ? (
          state.nisLoaded ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="text-xl font-semibold text-slate-900">Přihlášení do NIS</h3>
              <div className="h-11 w-full rounded-lg border-2 border-slate-300 bg-slate-50" />
              <div className="h-11 w-full rounded-lg border-2 border-slate-300 bg-slate-50" />
            </div>
          ) : (
            <div className={`space-y-3 rounded-2xl border border-slate-200 bg-white p-5 transition-opacity ${blink ? "opacity-30" : ""}`}>
              <p className="inline-block rounded-full border border-slate-300 bg-slate-100 px-2.5 py-0.5 font-mono text-xs font-semibold text-slate-600">
                {v.error.code}
              </p>
              <h3 className="text-lg font-semibold text-slate-900">{v.error.title}</h3>
              <p className="text-base leading-snug text-slate-700">{v.error.detail}</p>
            </div>
          )
        ) : intranetOk ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="text-lg font-semibold text-slate-900">Intranet FN Brno</h3>
            <p className="mt-1.5 text-base text-slate-700">Aktuality, dokumenty, jídelníček.</p>
          </div>
        ) : v.cause === "clock" ? (
          <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-5">
            <p className="inline-block rounded-full border border-slate-300 bg-slate-100 px-2.5 py-0.5 font-mono text-xs font-semibold text-slate-600">
              NET::ERR_CERT_DATE_INVALID
            </p>
            <h3 className="text-lg font-semibold text-slate-900">Vaše připojení není zabezpečené</h3>
            <p className="text-base text-slate-700">Certifikát serveru ještě není platný nebo už vypršel.</p>
          </div>
        ) : (
          <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-5">
            <p className="inline-block rounded-full border border-slate-300 bg-slate-100 px-2.5 py-0.5 font-mono text-xs font-semibold text-slate-600">
              ERR_INTERNET_DISCONNECTED
            </p>
            <h3 className="text-lg font-semibold text-slate-900">Nejste připojeni k internetu</h3>
            <p className="text-base text-slate-700">Zkontrolujte síťové připojení.</p>
          </div>
        )}

        <div className="mt-4 space-y-2.5">
          <div role="status" className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800">
            <strong>Marie:</strong> U mě NIS normálně jede.
          </div>
          <button
            type="button"
            disabled={disabled}
            onClick={() => setSheet("helpdesk")}
            className="flex min-h-11 w-full items-center justify-center rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 active:bg-slate-100"
          >
            <span>Zavolat helpdesk (linka 4444)</span>
          </button>
        </div>
      </AppBody>

      <Toast show={toast !== ""} text={toast} />

      <BottomSheet open={sheet === "quick"} title="Rychlé nastavení" onClose={() => setSheet(null)}>
        <div className="divide-y divide-slate-200">
          <Highlight active={helpActive && v.cause === "airplane" && env.airplane} label="Vypnout" badgeSide="right">
            <SwitchRow
              label="Režim Letadlo"
              checked={env.airplane}
              disabled={disabled}
              onChange={(airplane) => {
                dispatch({ type: "openNetwork" });
                dispatch({ type: "toggleAirplane", airplane });
                if (!airplane) later(() => dispatch({ type: "reconnectAfterAirplane" }), 500);
              }}
            />
          </Highlight>

          <Highlight active={helpActive && v.cause === "guestWifi" && env.wifi !== "FN-ZAMESTNANCI"} label="Otevřít" badgeSide="right">
            <ListRow
              title="Wi-Fi"
              subtitle={env.airplane ? "Vypnuto v režimu Letadlo" : env.wifi ?? "Nepřipojeno"}
              disabled={disabled || env.airplane}
              trailing={<span className="text-xl leading-none text-slate-400">›</span>}
              onClick={() => {
                dispatch({ type: "openNetwork" });
                setSheet("wifi");
              }}
            />
          </Highlight>

          <Highlight active={helpActive && v.cause === "clock" && !env.clockAuto} label="Otevřít" badgeSide="right">
            <ListRow
              title="Datum a čas"
              subtitle={clockLabel}
              disabled={disabled}
              trailing={<span className="text-xl leading-none text-slate-400">›</span>}
              onClick={() => {
                dispatch({ type: "openClock" });
                setSheet("clock");
              }}
            />
          </Highlight>
        </div>
      </BottomSheet>

      <OptionSheet
        open={sheet === "wifi"}
        title="Sítě Wi-Fi"
        options={NETWORKS}
        value={env.wifi ?? undefined}
        onPick={(ssid) => {
          if (disabled) return;
          dispatch({ type: "connect", ssid: ssid as Exclude<Wifi, null> });
        }}
        onClose={() => setSheet(null)}
      />

      <BottomSheet open={sheet === "clock"} title="Datum a čas" onClose={() => setSheet(null)}>
        <div className="space-y-3 p-4">
          <p className="text-base font-semibold text-slate-900">{clockLabel}</p>
          <Highlight active={helpActive && v.cause === "clock" && !env.clockAuto} label="Zapnout" badgeSide="right">
            <SwitchRow
              label="Nastavit čas automaticky"
              checked={env.clockAuto}
              disabled={disabled}
              onChange={(clockAuto) => dispatch({ type: "toggleClockAuto", clockAuto })}
            />
          </Highlight>
        </div>
      </BottomSheet>

      <ActionSheet
        open={sheet === "menu"}
        title="Prohlížeč"
        actions={[
          { id: "restart", label: "Restartovat prohlížeč" },
          { id: "cache", label: "Vymazat mezipaměť" },
        ]}
        onAction={(id) => {
          if (id === "restart") {
            dispatch({ type: "restartBrowser" });
            setSpinner(true);
            later(() => setSpinner(false), 1500);
          } else if (id === "cache") {
            dispatch({ type: "clearCache" });
            setToast("Mezipaměť vymazána");
            later(() => setToast(""), 1500);
          }
        }}
        onClose={() => setSheet(null)}
      />

      <BottomSheet open={sheet === "helpdesk"} title="Zavolat helpdesk?" onClose={() => setSheet(null)}>
        <div className="space-y-4 p-4">
          <p className="text-base text-slate-700">Chcete předat problém helpdesku na lince 4444?</p>
          <div className="space-y-2">
            <PrimaryButton
              disabled={disabled}
              onClick={() => {
                setSheet(null);
                dispatch({ type: "helpdesk" });
                setToast("Hovor předán helpdesku");
                later(complete, 600);
              }}
            >
              Zavolat
            </PrimaryButton>
            <PrimaryButton tone="secondary" onClick={() => setSheet(null)}>
              Zpět
            </PrimaryButton>
          </div>
        </div>
      </BottomSheet>
    </MobileApp>
  );
}
