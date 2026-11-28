"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { BrowserWindow, Dialog, ErrorPage, Highlight, PcButton, Screen, SuccessFlash, Toggle } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { useAutoComplete } from "../_shared";
import { step } from "./logic";
import { initialState, isFixed, score, type State, type Wifi } from "./score";
import { CORRECT_CLOCK, VARIANTS } from "./variants";

const NETWORKS: { ssid: Exclude<Wifi, null>; note: string }[] = [
  { ssid: "FN-ZAMESTNANCI", note: "zabezpečená, přihlášení účtem FN" },
  { ssid: "FN-HOST", note: "pro návštěvy" },
  { ssid: "Kavarna-Free", note: "otevřená" },
];

export default function Component({ variant, report, complete, disabled, helpActive }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(() => initialState(v));
  const [tab, setTab] = useState<"nis" | "intranet">("nis");
  const [flyout, setFlyout] = useState<null | "network" | "clock">(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [spinner, setSpinner] = useState(false);
  const [blink, setBlink] = useState(false);
  const [toast, setToast] = useState("");
  const [helpdeskOpen, setHelpdeskOpen] = useState(false);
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

  const env = state.env;
  const fixed = isFixed(env);
  const dispatch = useCallback((action: Parameters<typeof step>[1]) => setState((s) => step(s, action)), []);

  const reload = useCallback(() => {
    if (disabled) return;
    dispatch({ type: "reload" });
    if (fixed) later(() => dispatch({ type: "nisLoaded" }), 600);
    else {
      setBlink(true);
      later(() => setBlink(false), 250);
    }
  }, [disabled, dispatch, fixed, later]);

  // After the cause is fixed: auto-reload after 1 s.
  useEffect(() => {
    if (!fixed || state.nisLoaded || disabled) return;
    const t = window.setTimeout(() => dispatch({ type: "nisLoaded" }), 1000);
    return () => window.clearTimeout(t);
  }, [fixed, state.nisLoaded, disabled, dispatch]);

  useAutoComplete(state.nisLoaded, [], complete, 600);

  const network: "wifi" | "airplane" | "offline" | "guest" = env.airplane ? "airplane" : env.wifi === "FN-ZAMESTNANCI" ? "wifi" : env.wifi ? "guest" : "offline";
  const helpTargets = helpActive ? (v.cause === "clock" ? { clock: "datum!" } : { network: "síť" }) : undefined;

  const intranetOk = fixed || v.intranetWorks;
  const loaded = state.nisLoaded;

  const nisContent = loaded ? (
    <div className="flex h-full flex-col items-center justify-center gap-3">
      <h3 className="text-3xl font-semibold">Přihlášení do NIS</h3>
      <div className="h-11 w-64 rounded border-2 border-slate-400" />
      <div className="h-11 w-64 rounded border-2 border-slate-400" />
    </div>
  ) : (
    <div className={blink ? "opacity-30" : ""}>
      <ErrorPage {...v.error} />
    </div>
  );
  const intranetContent = intranetOk ? (
    <div className="p-6">
      <h3 className="text-2xl font-semibold">Intranet FN Brno</h3>
      <p className="mt-2 text-base">Aktuality, dokumenty, jídelníček.</p>
    </div>
  ) : v.cause === "clock" ? (
    <ErrorPage title="Vaše připojení není zabezpečené" detail="Certifikát serveru ještě není platný nebo už vypršel." code="NET::ERR_CERT_DATE_INVALID" />
  ) : (
    <ErrorPage title="Nejste připojeni k internetu" detail="Zkontrolujte síťové připojení." code="ERR_INTERNET_DISCONNECTED" />
  );

  const closeFlyout = () => setFlyout(null);
  useEffect(() => {
    if (!flyout) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setFlyout(null);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [flyout]);

  return (
    <Screen
      clock={env.clockAuto ? CORRECT_CLOCK : v.wrongClock}
      network={network}
      onClockClick={() => {
        if (disabled) return;
        setFlyout((f) => (f === "clock" ? null : "clock"));
        dispatch({ type: "openClock" });
      }}
      onNetworkClick={() => {
        if (disabled) return;
        setFlyout((f) => (f === "network" ? null : "network"));
        dispatch({ type: "openNetwork" });
      }}
      helpTargets={helpTargets}
    >
      <BrowserWindow
        tabs={[
          { id: "nis", title: "NIS" },
          { id: "intranet", title: "Intranet" },
        ]}
        activeTabId={tab}
        onTabChange={(id) => {
          if (disabled) return;
          setTab(id as "nis" | "intranet");
          if (id === "intranet") dispatch({ type: "intranetTab" });
        }}
        url={tab === "nis" ? "https://nis.fnbrno.cz" : "https://intranet.fnbrno.cz"}
        onReload={reload}
        toolbarExtra={
          <div className="relative">
            <button type="button" aria-label="Nabídka" aria-expanded={menuOpen} disabled={disabled} onClick={() => setMenuOpen((o) => !o)} className="h-10 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100">
              Menu
            </button>
            {menuOpen && (
              <div role="menu" className="os-pop-in absolute top-11 right-0 z-30 w-56 rounded-xl border border-slate-200 bg-white p-1 shadow-xl">
                <button
                  type="button"
                  role="menuitem"
                  className="min-h-11 w-full rounded-lg px-3 text-left text-sm font-medium hover:bg-sky-600 hover:text-white"
                  onClick={() => {
                    setMenuOpen(false);
                    dispatch({ type: "restartBrowser" });
                    setSpinner(true);
                    later(() => setSpinner(false), 1500);
                  }}
                >
                  Restartovat prohlížeč
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="min-h-11 w-full px-3 text-left text-sm hover:bg-sky-100"
                  onClick={() => {
                    setMenuOpen(false);
                    dispatch({ type: "clearCache" });
                    setToast("Mezipaměť vymazána");
                    later(() => setToast(""), 1500);
                  }}
                >
                  Vymazat mezipaměť
                </button>
              </div>
            )}
          </div>
        }
      >
        {tab === "nis" ? nisContent : intranetContent}
        {spinner && <div className="os-backdrop-in absolute inset-0 z-20 flex items-center justify-center bg-white/95 text-xl font-medium text-slate-700">Restartování prohlížeče…</div>}
      </BrowserWindow>

      <button
        type="button"
        data-help-id="helpdesk"
        disabled={disabled}
        onClick={() => {
          setFlyout(null);
          setHelpdeskOpen(true);
        }}
        className="absolute top-12 right-3 z-20 min-h-10 rounded-lg border border-slate-300 bg-white/95 px-3.5 text-sm font-semibold text-slate-800 shadow-sm backdrop-blur-sm transition-colors hover:bg-white"
      >
        Helpdesk (linka 4444)
      </button>
      <div role="status" className="os-pop-in absolute bottom-3 left-3 z-10 rounded-xl border border-slate-200 bg-white/95 px-4 py-2.5 text-sm font-medium text-slate-800 shadow-md backdrop-blur-sm">
        Marie: U mě NIS normálně jede.
      </div>
      {toast && <div role="status" className="absolute bottom-16 left-3 z-10 rounded bg-slate-800 px-3 py-1 text-base text-white shadow-lg">{toast}</div>}

      {flyout && (
        <>
          <div aria-hidden className="absolute inset-0 z-10" onClick={closeFlyout} />
          <div
            role="dialog"
            aria-label={flyout === "network" ? "Síť" : "Datum a čas"}
            className="absolute right-2 bottom-1 z-20 w-80 rounded-lg border-2 border-slate-600 bg-white p-3 text-sm shadow-2xl"
          >
            {flyout === "clock" ? (
              <>
                <p className="mb-2 text-base font-semibold">{env.clockAuto ? CORRECT_CLOCK : v.wrongClock}</p>
                <Highlight active={helpActive && v.cause === "clock" && !env.clockAuto} label="Zapnout">
                  <Toggle
                    data-help-id="set-clock-auto"
                    label="Nastavit čas automaticky"
                    checked={env.clockAuto}
                    disabled={disabled}
                    onChange={(clockAuto) => dispatch({ type: "toggleClockAuto", clockAuto })}
                  />
                </Highlight>
              </>
            ) : (
              <>
                <Highlight active={helpActive && v.cause === "airplane" && env.airplane} label="Vypnout">
                  <Toggle
                    data-help-id="set-airplane"
                    label="Režim Letadlo"
                    checked={env.airplane}
                    disabled={disabled}
                    onChange={(airplane) => {
                      dispatch({ type: "toggleAirplane", airplane });
                      if (!airplane) later(() => dispatch({ type: "reconnectAfterAirplane" }), 500);
                    }}
                  />
                </Highlight>
                <ul className={`mt-2 space-y-1 ${env.airplane ? "pointer-events-none opacity-40" : ""}`} aria-label="Sítě Wi-Fi">
                  {NETWORKS.map((n) => (
                    <li key={n.ssid} className="flex items-center gap-2 rounded border border-slate-300 p-1.5">
                      <span className="flex-1">
                        <strong>{n.ssid}</strong>
                        <br />
                        <span className="text-[13px] text-slate-600">
                          {n.note}
                          {env.wifi === n.ssid && " · Připojeno"}
                        </span>
                      </span>
                      <Highlight active={helpActive && v.cause === "guestWifi" && n.ssid === "FN-ZAMESTNANCI" && env.wifi !== n.ssid} label="Připojit">
                        <PcButton
                          data-help-id={"connect-" + n.ssid}
                          disabled={disabled || env.wifi === n.ssid}
                          onClick={() => dispatch({ type: "connect", ssid: n.ssid })}
                        >
                          Připojit
                        </PcButton>
                      </Highlight>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </>
      )}

      <Dialog
        open={helpdeskOpen}
        title="Zavolat helpdesk?"
        onClose={() => setHelpdeskOpen(false)}
        footer={
          <>
            <PcButton onClick={() => setHelpdeskOpen(false)}>Zpět</PcButton>
            <PcButton
              primary
              disabled={disabled}
              onClick={() => {
                setHelpdeskOpen(false);
                dispatch({ type: "helpdesk" });
                setToast("Hovor předán helpdesku");
                later(complete, 600);
              }}
            >
              Zavolat
            </PcButton>
          </>
        }
      >
        <p className="text-base">Chcete předat problém helpdesku na lince 4444?</p>
      </Dialog>
      <SuccessFlash show={loaded} text="NIS se načetl" />
    </Screen>
  );
}
