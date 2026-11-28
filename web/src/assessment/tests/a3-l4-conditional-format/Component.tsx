"use client";
import { useEffect, useRef, useState } from "react";
import { Dialog, Highlight, PcButton, Screen, Select, TextInput, Window } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import {
  applyFill,
  applyRule,
  cellKey,
  columnSelection,
  fmt,
  highlightedRows,
  initialState,
  OP_CS,
  OP_SIGN,
  parseNum,
  score,
  selectCell,
  VALUE_COL,
  type Col,
  type Op,
  type State,
} from "./score";
import { getVariant } from "./variants";

const COLS: Col[] = ["A", "B", "C"];
const WIDTH: Record<Col, number> = { A: 250, B: 130, C: 190 };
const OPS: Op[] = ["gt", "lt", "between", "eq"];

export default function Component({ variant, role, report, complete, disabled, helpActive }: TestComponentProps) {
  const v = getVariant(variant, role);
  const [state, setState] = useState<State>(initialState);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dialogOp, setDialogOp] = useState<Op | null>(null);
  const [val, setVal] = useState("");
  const [val2, setVal2] = useState("");
  const [format, setFormat] = useState("red");
  const [ruleFormat, setRuleFormat] = useState("red");

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  // Every applied rule or fill is a try; complete after the report above has the new score.
  const tries = state.rulesApplied + state.manualFill.length;
  const lastTries = useRef(tries);
  useEffect(() => {
    if (tries === lastTries.current) return;
    lastTries.current = tries;
    complete();
  }, [tries, complete]);

  const sel = state.selection;
  const inSel = (col: Col, row: number) => !!sel && sel.col === col && row >= sel.from && row <= sel.to;
  const hi = new Set(highlightedRows(state.rule, v));
  const colSelected = !!sel && sel.col === VALUE_COL && sel.from === 0 && sel.to === v.rows.length - 1;
  const help = !helpActive ? null : dialogOp ? "value" : menuOpen ? "op" : !colSelected ? "column" : "menu";

  const ok = () => {
    if (!dialogOp || disabled) return;
    const next = applyRule(state, dialogOp, parseNum(val), dialogOp === "between" ? parseNum(val2) : undefined);
    if (next === state) return;
    setState(next);
    setRuleFormat(format);
    setDialogOp(null);
  };

  const nameBox = sel ? (sel.from === sel.to ? `${sel.col}${sel.from + 2}` : `${sel.col}${sel.from + 2}:${sel.col}${sel.to + 2}`) : "";
  const formula = sel && sel.from === sel.to ? (sel.col === "C" ? fmt(v.rows[sel.from].value) : sel.col === "A" ? v.rows[sel.from].a : v.rows[sel.from].b) : "";

  return (
    <Screen>
      <Window title={`Tabulky – ${v.file}`}>
        <div className="flex h-full flex-col bg-white">
          <div className="flex gap-1 border-b border-slate-200 bg-slate-50 px-2 pt-1 text-sm">
            {["Soubor", "Domů", "Vložení", "Data"].map((t) => (
              <span key={t} className={`rounded-t-md px-3 py-1 ${t === "Domů" ? "border border-b-0 border-slate-200 bg-white font-semibold" : "text-slate-600"}`}>
                {t}
              </span>
            ))}
          </div>
          <div className="relative flex items-center gap-2 border-b border-slate-200 px-2 py-1">
            <PcButton
              disabled={disabled || !sel}
              onClick={() => {
                setMenuOpen(false);
                if (!disabled) setState((s) => applyFill(s));
              }}
            >
              <span aria-hidden className="inline-block size-3.5 rounded-sm border border-amber-700 bg-amber-300" /> Barva výplně
            </PcButton>
            <Highlight active={help === "menu"} label="Podmíněné formátování">
              <PcButton data-help-id="cf" aria-haspopup="menu" aria-expanded={menuOpen} disabled={disabled} onClick={() => setMenuOpen((o) => !o)}>
                Podmíněné formátování ▾
              </PcButton>
            </Highlight>
            {menuOpen && (
              <div role="menu" className="os-pop-in absolute top-14 left-[250px] z-30 w-64 rounded-xl border border-slate-900/12 bg-white p-1 shadow-xl">
                <p className="px-3 pt-1.5 pb-1 text-xs font-semibold tracking-wide text-slate-500 uppercase">Zvýraznit buňky, které jsou</p>
                {OPS.map((op) => (
                  <Highlight key={op} active={help === "op" && op === v.op} label="Tuto" className="block">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        setVal("");
                        setVal2("");
                        setDialogOp(op);
                      }}
                      className="flex min-h-10 w-full items-center rounded-lg px-3 text-left text-sm font-medium hover:bg-sky-50"
                    >
                      {OP_CS[op]}
                    </button>
                  </Highlight>
                ))}
                <div className="my-1 border-t border-slate-200" />
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    setState((s) => ({ ...s, rule: null }));
                  }}
                  className="flex min-h-10 w-full items-center rounded-lg px-3 text-left text-sm font-medium hover:bg-sky-50"
                >
                  Vymazat pravidla
                </button>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2 border-b border-slate-200 px-2 py-1 text-sm">
            <span className="w-24 rounded border border-slate-300 px-2 py-0.5 font-mono">{nameBox || " "}</span>
            <span className="text-slate-500 italic">fx</span>
            <span className="flex-1 rounded border border-slate-300 px-2 py-0.5">{formula || " "}</span>
          </div>

          <div className="min-h-0 flex-1 overflow-auto px-2 py-1" onClick={() => setMenuOpen(false)}>
            <table className="border-collapse text-[15px]" role="grid" aria-label={v.file}>
              <thead>
                <tr>
                  <th className="w-10 border border-slate-300 bg-slate-100" />
                  {COLS.map((c) => (
                    <th key={c} style={{ width: WIDTH[c] }} className="border border-slate-300 p-0">
                      {c === VALUE_COL ? (
                        <Highlight active={help === "column"} label="1. Sloupec" className="block">
                          <button
                            type="button"
                            data-help-id="col-C"
                            disabled={disabled}
                            onClick={() => setState((s) => ({ ...s, selection: columnSelection(v, c) }))}
                            className={`h-11 w-full text-sm font-semibold ${colSelected ? "bg-sky-200" : "bg-slate-100 hover:bg-slate-200"}`}
                          >
                            {c}
                          </button>
                        </Highlight>
                      ) : (
                        <button
                          type="button"
                          disabled={disabled}
                          onClick={() => setState((s) => ({ ...s, selection: columnSelection(v, c) }))}
                          className={`h-11 w-full text-sm font-semibold ${sel?.col === c && sel.from === 0 && sel.to === v.rows.length - 1 ? "bg-sky-200" : "bg-slate-100 hover:bg-slate-200"}`}
                        >
                          {c}
                        </button>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-slate-300 bg-slate-100 text-center text-sm text-slate-600">1</td>
                  {COLS.map((c) => (
                    <td key={c} className="border border-slate-300 px-2 py-0.5 font-semibold">
                      {v.headers[c]}
                    </td>
                  ))}
                </tr>
                {v.rows.map((r, i) => (
                  <tr key={i}>
                    <td className="border border-slate-300 bg-slate-100 text-center text-sm text-slate-600">{i + 2}</td>
                    {COLS.map((c) => {
                      const ruleHit = c === VALUE_COL && hi.has(i);
                      const filled = state.manualFill.includes(cellKey(c, i));
                      return (
                        <td key={c} className="border border-slate-300 p-0">
                          <button
                            type="button"
                            disabled={disabled}
                            aria-pressed={inSel(c, i)}
                            onClick={(e) => setState((s) => ({ ...s, selection: selectCell(s.selection, c, i, e.shiftKey) }))}
                            className={`flex h-7 w-full items-center px-2 text-left ${c === "C" ? "justify-end tabular-nums" : ""} ${
                              ruleHit ? (ruleFormat === "red" ? "bg-red-100 font-semibold text-red-900" : "bg-yellow-200 font-semibold text-yellow-950") : filled ? "bg-amber-200" : ""
                            } ${inSel(c, i) ? "outline-2 -outline-offset-2 outline-sky-600" : ""}`}
                          >
                            {ruleHit && <span className="mr-auto text-xs font-bold">!</span>}
                            {c === "A" ? r.a : c === "B" ? r.b : fmt(r.value)}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="border-t border-slate-200 bg-slate-50 px-3 py-1 text-sm text-slate-700">
            {state.rule
              ? `Pravidlo: ${state.rule.col}${state.rule.from + 2}:${state.rule.col}${state.rule.to + 2} – hodnota ${OP_SIGN[state.rule.op]} ${fmt(state.rule.value)}${
                  state.rule.op === "between" && state.rule.value2 !== undefined ? ` a ${fmt(state.rule.value2)}` : ""
                }`
              : "Podmíněné formátování: žádné pravidlo"}
          </p>
        </div>
      </Window>

      <Dialog
        open={dialogOp !== null}
        title={dialogOp ? OP_CS[dialogOp].replace("…", "") : ""}
        width={460}
        onClose={() => setDialogOp(null)}
        footer={
          <>
            <PcButton onClick={() => setDialogOp(null)}>Zrušit</PcButton>
            <PcButton primary disabled={disabled || Number.isNaN(parseNum(val))} onClick={ok}>
              OK
            </PcButton>
          </>
        }
      >
        <p className="mb-2 text-base">Formátovat buňky, které jsou {dialogOp ? OP_CS[dialogOp].replace("…", "").toLowerCase() : ""}:</p>
        <div className="flex items-end gap-2">
          <Highlight active={help === "value"} label={fmt(v.threshold)}>
            <TextInput data-help-id="value" label="Hodnota" value={val} inputMode="decimal" autoFocus onChange={setVal} onEnter={ok} className="w-32" />
          </Highlight>
          {dialogOp === "between" && (
            <>
              <span className="pb-2.5">a</span>
              <TextInput label="Do" value={val2} inputMode="decimal" onChange={setVal2} onEnter={ok} className="w-32" />
            </>
          )}
        </div>
        <Select
          label="Formát:"
          value={format}
          onChange={setFormat}
          options={[
            { value: "red", label: "Světle červená výplň" },
            { value: "yellow", label: "Žlutá výplň" },
          ]}
        />
      </Dialog>
    </Screen>
  );
}
