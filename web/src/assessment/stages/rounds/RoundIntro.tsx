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
        <div className="mx-auto w-full max-w-xl rounded-3xl border border-line bg-surface p-7 shadow-[0_8px_30px_rgba(29,29,31,0.05)] sm:p-10">
          <div className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-line bg-canvas px-3.5 py-1.5">
            <div aria-hidden className="flex w-16 gap-1">
              {[1, 2, 3, 4].map((r) => (
                <span
                  key={r}
                  className={`h-1.5 flex-1 rounded-full ${
                    r < round ? "bg-accent/45" : r === round ? "bg-accent" : "bg-line"
                  }`}
                />
              ))}
            </div>
            <span className="text-sm font-medium text-ink-muted tabular-nums">Kolo {round} ze 4</span>
          </div>
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="text-[1.85rem] leading-tight font-semibold tracking-tight outline-none sm:text-[2.25rem]"
          >
            {c.heading}
          </h1>
          <Lead>{c.lead}</Lead>
          <Button
            className="mt-8 gap-2 shadow-[0_2px_8px_rgba(14,110,103,0.22)] sm:w-auto sm:px-8"
            onClick={onContinue}
          >
            {c.button}
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              className="size-5 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14" />
              <path d="m13 6 6 6-6 6" />
            </svg>
          </Button>
        </div>
      </Screen>
    </>
  );
}
