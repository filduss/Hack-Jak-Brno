"use client";
// Control for the folding parts in fold.tsx: unfolding everything for print.
import { useEffect } from "react";

const FOLDS = "main details[data-fold]";

function folds() {
  return Array.from(document.querySelectorAll<HTMLDetailsElement>(FOLDS));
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
