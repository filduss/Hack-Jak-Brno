"use client";
// Short screen before each round (plans/round-tests/03-runner-and-flow.md §3.3).
// Never shows how many tasks rounds 2–4 have, so earlier results stay hidden.
import { useEffect, useRef } from "react";
import type { Level } from "../../test-types";
import { TopBar } from "@/components/top-bar";
import { Button, Lead, Screen } from "@/components/ui";

const COPY: Record<Level, { heading: string; lead: string; button: string }> = {
  1: {
    heading: "Pět úkolů z běžného dne",
    lead: "Na čase nezáleží, v klidu si vše prohlédněte. Každý úkol má jeden pokus. Když nevíte, jak dál, zvolte Další úkol.",
    button: "Začít",
  },
  2: {
    heading: "Kolo 2",
    lead: "Teď přijdou o kousek těžší úkoly.",
    button: "Pokračovat",
  },
  3: {
    heading: "Kolo 3",
    lead: "Teď přijdou o kousek těžší úkoly.",
    button: "Pokračovat",
  },
  4: {
    heading: "Kolo 4",
    lead: "Teď přijdou o kousek těžší úkoly.",
    button: "Pokračovat",
  },
};

export function RoundIntro({ round, onContinue }: { round: Level; onContinue: () => void }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, [round]);

  const c = COPY[round];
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
