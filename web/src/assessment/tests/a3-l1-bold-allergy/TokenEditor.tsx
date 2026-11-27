"use client";
// Minimal rich-text surface: tokens are words, selection is by mouse (native), double click or
// keyboard (arrows, Shift+arrows). Bold is applied per token.
import { useEffect, useRef, useState } from "react";
import { Highlight } from "../../mock-os";
import { tokenize } from "./score";

interface Props {
  lines: string[];
  bold: string[];
  selection: string[];
  onSelect(ids: string[]): void;
  onBold(method: "button" | "shortcut"): void;
  disabled: boolean;
  helpTargetId: string | null; // token to highlight when help is active
}

export function TokenEditor({ lines, bold, selection, onSelect, onBold, disabled, helpTargetId }: Props) {
  const pageRef = useRef<HTMLDivElement>(null);
  const tokens = tokenize(lines);
  const [cursor, setCursor] = useState(0);
  const [anchor, setAnchor] = useState<number | null>(null);
  const [keyboardSel, setKeyboardSel] = useState(false);

  // Mouse selection. Keep the last non-empty selection so clicking toolbar buttons does not lose it.
  useEffect(() => {
    if (disabled) return;
    const onSel = () => {
      const sel = window.getSelection();
      const page = pageRef.current;
      if (!sel || sel.isCollapsed || !page || !page.contains(sel.anchorNode)) return;
      const ids = [...page.querySelectorAll<HTMLElement>("[data-token]")]
        .filter((el) => sel.containsNode(el, true))
        .map((el) => el.dataset.token!);
      if (ids.length) {
        setKeyboardSel(false);
        onSelect(ids);
      }
    };
    document.addEventListener("selectionchange", onSel);
    return () => document.removeEventListener("selectionchange", onSel);
  }, [disabled, onSelect]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
      e.preventDefault();
      onBold("shortcut");
      return;
    }
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = Math.max(0, Math.min(tokens.length - 1, cursor + (e.key === "ArrowRight" ? 1 : -1)));
    setCursor(next);
    setKeyboardSel(true);
    if (e.shiftKey) {
      const a = anchor ?? cursor;
      setAnchor(a);
      const [lo, hi] = a <= next ? [a, next] : [next, a];
      onSelect(tokens.slice(lo, hi + 1).map((t) => t.id));
    } else {
      setAnchor(null);
      onSelect([tokens[next].id]);
    }
  };

  return (
    <div
      ref={pageRef}
      tabIndex={0}
      aria-label="Text dokumentu"
      onKeyDown={onKeyDown}
      className="h-full cursor-text overflow-auto bg-white p-8 text-lg leading-[1.6] select-text"
    >
      {lines.map((line, li) => (
        <div key={li}>
          {tokens
            .filter((t) => t.line === li)
            .map((t) => {
              const isBold = bold.includes(t.id);
              const isSel = keyboardSel && selection.includes(t.id);
              const span = (
                <span data-token={t.id} className={`${isBold ? "font-bold" : ""} ${isSel ? "bg-sky-200 underline" : ""}`}>
                  {t.text}
                </span>
              );
              return (
                <span key={t.id}>
                  {helpTargetId === t.id ? (
                    <Highlight active label="1. Označte" className="inline-block">
                      {span}
                    </Highlight>
                  ) : (
                    span
                  )}{" "}
                </span>
              );
            })}
        </div>
      ))}
    </div>
  );
}
