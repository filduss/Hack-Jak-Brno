"use client";
import { useEffect, useMemo, useState } from "react";
import { hashString, seededShuffle } from "../../engine/random";
import { AppBar, AppBody, ListRow, MobileApp, OptionSheet, Section, type SheetOption } from "../../mock-mobile";
import { Highlight } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { useAutoComplete } from "../_shared";
import { initialState, score, type State } from "./score";
import { getVariant } from "./variants";

export default function MobileComponent({ variant, role, report, complete, disabled, helpActive }: TestComponentProps) {
  const v = getVariant(variant, role);
  const [state, setState] = useState<State>(() => initialState(v));
  const [pickingId, setPickingId] = useState<string | null>(null);

  const order = useMemo(() => {
    const o = seededShuffle(v.snippets, hashString("A3-L2" + variant + v.skin));
    return o[0].id === "n1" ? [...o.slice(1), o[0]] : o;
  }, [v, variant]);

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const allPlaced = v.snippets.every((s) => state.placement[s.id] !== null);
  useAutoComplete(allPlaced && !disabled, [state.placement], complete);

  const unplaced = order.filter((s) => state.placement[s.id] === null);
  const firstWrong = order.find((s) => state.placement[s.id] !== s.field);
  const pickingSnippet = order.find((s) => s.id === pickingId);
  const options: SheetOption[] = v.fields.map((f) => ({
    value: f.id,
    label: f.label,
    note: f.hint,
    badge: pickingSnippet && helpActive && f.id === pickingSnippet.field ? "Sem" : undefined,
  }));

  return (
    <MobileApp>
      <AppBar title={v.formTitle} subtitle="Zařaďte poznámky do polí" />
      <AppBody>
        {unplaced.length > 0 && (
          <Section title="Poznámky k zařazení">
            {unplaced.map((s) => (
              <Highlight key={s.id} active={helpActive && firstWrong?.id === s.id} label="Klepněte" badgeSide="right">
                <ListRow
                  title={s.text}
                  subtitle="Klepnutím vyberete pole"
                  disabled={disabled}
                  onClick={() => setPickingId(s.id)}
                  trailing={<span className="text-xs font-semibold text-sky-700">Vybrat</span>}
                />
              </Highlight>
            ))}
          </Section>
        )}

        {v.fields.map((f) => {
          const placed = order.filter((s) => state.placement[s.id] === f.id);
          return (
            <Section key={f.id} title={`${f.label} — ${f.hint}`}>
              {placed.length === 0 ? (
                <p className="px-4 py-3 text-sm text-slate-500">Zatím prázdné</p>
              ) : (
                placed.map((s) => (
                  <Highlight key={s.id} active={helpActive && firstWrong?.id === s.id} label="Přesunout" badgeSide="right">
                    <ListRow
                      title={s.text}
                      disabled={disabled}
                      onClick={() => setPickingId(s.id)}
                      trailing={<span className="text-xs font-semibold text-sky-800">Přesunout</span>}
                    />
                  </Highlight>
                ))
              )}
            </Section>
          );
        })}
      </AppBody>

      <OptionSheet
        open={pickingId !== null}
        title="Kam to patří?"
        options={options}
        value={pickingSnippet ? (state.placement[pickingSnippet.id] ?? undefined) : undefined}
        onPick={(fid) => {
          if (disabled || !pickingId) return;
          setState((s) => ({
            placement: { ...s.placement, [pickingId]: fid },
            changes: s.changes + 1,
          }));
        }}
        onClose={() => setPickingId(null)}
      />
    </MobileApp>
  );
}
