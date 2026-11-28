"use client";
import { useEffect, useState } from "react";
import { AppBar, MobileApp } from "../../mock-mobile";
import type { TestComponentProps } from "../../test-types";
import { MailParts } from "./MailParts";
import { initialState, score, type Part, type State } from "./score";
import { VARIANTS } from "./variants";

export default function MobileComponent({ variant, report, complete, disabled, helpActive }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(initialState);

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const pick = (p: Part) => {
    if (disabled || state.picked) return;
    setState({ picked: p });
    window.setTimeout(complete, 500);
  };

  return (
    <MobileApp>
      <AppBar title="Pošta" />
      <div className="min-h-0 flex-1 overflow-y-auto bg-white px-5 py-4">
        <MailParts v={v} picked={state.picked} onPick={pick} disabled={disabled} helpActive={helpActive} />
      </div>
    </MobileApp>
  );
}
