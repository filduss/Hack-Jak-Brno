"use client";
// Controls for the folding parts in fold.tsx: "Rozbalit vše" and unfolding everything for print.
import { useEffect, useState } from "react";

const FOLDS = "main details[data-fold]";

function folds() {
  return Array.from(document.querySelectorAll<HTMLDetailsElement>(FOLDS));
}

/** Opens every fold, or closes every fold when none is closed. The label is worked out again on each click. */
export function FoldAll() {
  const [allOpen, setAllOpen] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        const all = folds();
        const open = all.some((d) => !d.open);
        for (const d of all) d.open = open;
        setAllOpen(open);
      }}
      className="no-print inline-flex min-h-11 items-center rounded-xl px-3 text-base font-medium text-accent hover:bg-accent-soft"
    >
      {allOpen ? "Sbalit vše" : "Rozbalit vše"}
    </button>
  );
}

/** Renders nothing. While printing, every fold is open; afterwards the closed ones close again. */
export function PrintUnfold() {
  useEffect(() => {
    let closed: HTMLDetailsElement[] = [];
    const before = () => {
      closed = folds().filter((d) => !d.open);
      for (const d of closed) d.open = true;
    };
    const after = () => {
      for (const d of closed) d.open = false;
      closed = [];
    };
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => {
      window.removeEventListener("beforeprint", before);
      window.removeEventListener("afterprint", after);
    };
  }, []);
  return null;
}
