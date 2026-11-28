"use client";
import { useEffect, useState } from "react";
import { Screen, Window } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { MailParts } from "./MailParts";
import { initialState, score, type Part, type State } from "./score";
import { VARIANTS } from "./variants";

export default function Component({ variant, report, complete, disabled, helpActive }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(initialState);

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const pick = (p: Part) => {
    if (disabled || state.picked) return;
    setState({ picked: p });
    window.setTimeout(complete, 500); // let the outline show first
  };

  return (
    <Screen>
      <Window title="Pošta" x={140} y={30} width={680} height={520}>
        <div className="min-h-0 flex-1 overflow-auto p-6">
          <MailParts v={v} picked={state.picked} onPick={pick} disabled={disabled} helpActive={helpActive} />
        </div>
      </Window>
    </Screen>
  );
}
