"use client";
// A run is never resumed: Level 0 -> workplace -> position -> tasks, always whole and in order.
// Each step hands the next one a one-time pass that lives only in this tab's memory (no cookie, no
// storage). A page that opens without its pass (reload, back button, new tab, typed address, or
// the same page shown a second time) drops the run on the server and sends the person back to
// Level 0 (restartRun). The server keeps its own guards; this only catches what it cannot see.
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { restartRun } from "@/app/actions";

export type RunStep = "workplace" | "assessment";
type Pass = { step: RunStep; used: boolean };

let pass: Pass | null = null;

/** Lets the next page of the run open once. Call right before moving on to it. */
export function grantRunStep(step: RunStep) {
  pass = { step, used: false };
}

/** The run is over (saved): nothing may open without starting again. */
export function endRun() {
  pass = null;
}

/** Shows `children` only when this page was reached straight from the step before it. */
export function RunGate({ step, children }: { step: RunStep; children: ReactNode }) {
  // One visit = from showing the page until it is hidden. Next keeps left pages mounted but hidden
  // (React Activity) and shows them again with their old state, so each show must claim a new
  // pass. React's dev-only double effect hides and shows within the same task: that stays one visit.
  const visit = useRef<{ pass: Pass; ending?: number } | null>(null);
  const [open, setOpen] = useState(false);

  // Claiming the pass is a side effect on state outside React, so it belongs in an effect; the
  // layout effect sets `open` before paint, so a returning hidden page never flashes its old form.
  /* eslint-disable react-hooks/set-state-in-effect */
  useLayoutEffect(() => {
    const v = visit.current;
    if (v?.ending !== undefined) {
      window.clearTimeout(v.ending);
      v.ending = undefined;
      setOpen(true);
    } else if (pass?.step === step && !pass.used) {
      pass.used = true;
      visit.current = { pass };
      setOpen(true);
    } else {
      setOpen(false);
      void restartRun();
    }
    return () => {
      const current = visit.current;
      if (!current) return;
      current.ending = window.setTimeout(() => {
        if (pass === current.pass) pass = null;
        visit.current = null;
      }, 0);
    };
  }, [step]);
  /* eslint-enable react-hooks/set-state-in-effect */

  return open ? children : null;
}
