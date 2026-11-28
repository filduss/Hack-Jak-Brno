"use client";
// Short screen before the first round (plans/round-tests/03-runner-and-flow.md §3.3). Rounds 2–4
// follow without a screen in between (decided 2026-11-28), so the run feels like one flow.
import { useEffect, useRef } from "react";
import { TopBar } from "@/components/top-bar";
import { Button, Lead, Screen } from "@/components/ui";

const COPY = {
  heading: "Pět úkolů z běžného dne",
  lead: "Na čase nezáleží, v klidu si vše prohlédněte. Každý úkol má jeden pokus. Když nevíte, jak dál, zvolte Další úkol.",
  button: "Začít",
};

export function RoundIntro({ onContinue }: { onContinue: () => void }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  const c = COPY;
  return (
    <>
      <TopBar />
      <Screen center wide tight>
        <div className="mx-auto w-full max-w-xl">
          <h1 ref={headingRef} tabIndex={-1} className="text-[2rem] leading-tight font-semibold tracking-tight outline-none sm:text-[2.4rem]">
            {c.heading}
          </h1>
          <Lead>{c.lead}</Lead>
          <Button className="mt-8 w-full sm:w-auto" onClick={onContinue}>
            {c.button}
          </Button>
        </div>
      </Screen>
    </>
  );
}
