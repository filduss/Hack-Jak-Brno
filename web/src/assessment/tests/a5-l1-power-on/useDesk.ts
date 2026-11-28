"use client";
// State of the A5-L1 desk for both layouts: reports the score, finishes the boot, completes when working,
// and ends the test on a marked wrong button.
import { useEffect, useState } from "react";
import type { TestComponentProps } from "../../test-types";
import { useAutoComplete } from "../_shared";
import { initialState, isWorking, score, step, wrongActionOf, type Action, type WrongAction } from "./score";
import { VARIANTS } from "./variants";

export const BOOT_MS = 1200;

/** `onWrong` is the component's fail(): a marked wrong button ends the test at once. */
export function useDesk({ variant, report, complete, disabled }: TestComponentProps, onWrong: (action: WrongAction) => void) {
  const v = VARIANTS[variant];
  const [state, setState] = useState(() => initialState(v));
  // Marked wrong buttons (score.ts WRONG_ACTIONS) end the test at once; everything else changes the desk.
  const act = (a: Action) => {
    if (disabled) return;
    const wrong = wrongActionOf(state, a);
    if (wrong) onWrong(wrong);
    else setState((s) => step(s, a));
  };

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  useEffect(() => {
    if (state.pc !== "booting") return;
    const t = window.setTimeout(() => setState((s) => step(s, { type: "bootDone" })), BOOT_MS);
    return () => window.clearTimeout(t);
  }, [state.pc]);

  const working = isWorking(state);
  useAutoComplete(working, [], complete, 900);

  return {
    v,
    state,
    deskProps: {
      state,
      place: v.place,
      disabled: disabled || working,
      onMonitor: () => act({ type: "monitor" }),
      onPc: () => act({ type: "pc" }),
      onKeyboard: () => act({ type: "keyboard" }),
      onMouse: () => act({ type: "mouse" }),
    },
  };
}
