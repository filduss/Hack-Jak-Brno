"use client";
import { useEffect, useRef, useState } from "react";
import { ActionSheet, AppBar, AppBody, BottomBar, BottomSheet, MobileApp, MobileInput, OptionSheet, PrimaryButton } from "../../mock-mobile";
import { HelpOutline } from "../../mock-os";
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

// Phone sheet app: columns A and C only (B is not needed for the task and would force sideways scrolling).
const COLS: Col[] = ["A", "C"];
const OPS: Op[] = ["gt", "lt", "between", "eq"];

export default function MobileComponent({ variant, role, report, complete, disabled, helpActive }: TestComponentProps) {
  const v = getVariant(variant, role);
  const [state, setState] = useState<State>(initialState);
  const [formatSheet, setFormatSheet] = useState(false);
  const [opSheet, setOpSheet] = useState(false);
  const [valueOp, setValueOp] = useState<Op | null>(null);
  const [val, setVal] = useState("");
  const [val2, setVal2] = useState("");

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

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
  const anySheet = formatSheet || opSheet || valueOp !== null;
  const help = !helpActive ? null : valueOp ? "value" : opSheet ? "op" : formatSheet ? "cf" : !colSelected ? "column" : "format";

  const apply = () => {
    if (!valueOp || disabled) return;
    const next = applyRule(state, valueOp, parseNum(val), valueOp === "between" ? parseNum(val2) : undefined);
    if (next === state) return;
    setState(next);
    setValueOp(null);
  };

  return (
    <MobileApp>
      <AppBar title={v.file} subtitle="Tabulky" />
      <AppBody>
        <table className="w-full border-collapse bg-white text-base" role="grid" aria-label={v.file}>
          <thead>
            <tr>
              <th className="w-9 border border-slate-300 bg-slate-100" />
              {COLS.map((c) => (
                <th key={c} className="border border-slate-300 p-0">
                  <button
                    type="button"
                    data-help-id={"col-" + c}
                    disabled={disabled}
                    onClick={() => setState((s) => ({ ...s, selection: columnSelection(v, c) }))}
                    className={`h-11 w-full text-sm font-semibold ${sel?.col === c && sel.from === 0 && sel.to === v.rows.length - 1 ? "bg-sky-200" : "bg-slate-100"}`}
                  >
                    {c}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-slate-300 bg-slate-100 text-center text-sm text-slate-600">1</td>
              {COLS.map((c) => (
                <td key={c} className="border border-slate-300 px-2 py-1 text-sm font-semibold">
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
                        onClick={() => setState((s) => ({ ...s, selection: selectCell(s.selection, c, i, false) }))}
                        className={`flex min-h-11 w-full items-center px-2 text-left ${c === "C" ? "justify-end tabular-nums" : "truncate"} ${
                          ruleHit ? "bg-red-100 font-semibold text-red-900" : filled ? "bg-amber-200" : ""
                        } ${inSel(c, i) ? "outline-2 -outline-offset-2 outline-sky-600" : ""}`}
                      >
                        {ruleHit && <span className="mr-auto text-xs font-bold">!</span>}
                        {c === "A" ? r.a : fmt(r.value)}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="px-4 pt-2 text-sm text-slate-600">
          {state.rule
            ? `Pravidlo: ${state.rule.col}${state.rule.from + 2}:${state.rule.col}${state.rule.to + 2} – hodnota ${OP_SIGN[state.rule.op]} ${fmt(state.rule.value)}${
                state.rule.op === "between" && state.rule.value2 !== undefined ? ` a ${fmt(state.rule.value2)}` : ""
              }`
            : "Podmíněné formátování: žádné pravidlo"}
        </p>
      </AppBody>
      <BottomBar>
        <PrimaryButton data-help-id="format" disabled={disabled || !sel} onClick={() => setFormatSheet(true)}>
          Formát
        </PrimaryButton>
      </BottomBar>

      <ActionSheet
        open={formatSheet}
        title="Formát buněk"
        onClose={() => setFormatSheet(false)}
        actions={[
          { id: "cf", label: "Podmíněné formátování", helpId: "cf" },
          { id: "fill", label: "Barva výplně" },
        ]}
        onAction={(id) => {
          if (id === "cf") setOpSheet(true);
          else if (!disabled) setState((s) => applyFill(s));
        }}
      />
      <OptionSheet
        open={opSheet}
        title="Zvýraznit buňky, které jsou"
        options={OPS.map((op) => ({ value: op, label: OP_CS[op], helpId: "op-" + op }))}
        onClose={() => setOpSheet(false)}
        onPick={(op) => {
          setVal("");
          setVal2("");
          setValueOp(op as Op);
        }}
      />
      <BottomSheet open={valueOp !== null} title={valueOp ? OP_CS[valueOp].replace("…", "") : ""} onClose={() => setValueOp(null)}>
        <div className="space-y-3 p-4">
          <MobileInput label="Hodnota" helpId="value" inputMode="decimal" value={val} onChange={(e) => setVal(e.target.value)} />
          {valueOp === "between" && <MobileInput label="Do" inputMode="decimal" value={val2} onChange={(e) => setVal2(e.target.value)} />}
          <p className="text-sm text-slate-600">Zvýraznění: světle červená výplň</p>
          <PrimaryButton disabled={disabled || Number.isNaN(parseNum(val))} onClick={apply}>
            Použít
          </PrimaryButton>
        </div>
      </BottomSheet>

      <HelpOutline active={help === "column"} helpId="col-C" label="1. Sloupec" />
      <HelpOutline active={help === "format" && !anySheet} helpId="format" label="Formát" />
      <HelpOutline active={help === "cf"} helpId="cf" label="Tuto" />
      <HelpOutline active={help === "op"} helpId={"op-" + v.op} label="Tuto" />
      <HelpOutline active={help === "value"} helpId="value" label={fmt(v.threshold)} />
    </MobileApp>
  );
}
