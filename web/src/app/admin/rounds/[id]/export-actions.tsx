"use client";

import { useState } from "react";
import { FormError } from "@/components/ui";
import type { Device } from "@/lib/devices";

const ACTION_BTN =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-3.5 text-base font-medium text-ink transition-colors hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-50";

/**
 * Export to PDF (Typst-compiled download) and Print action for an admin survey round.
 * Print loads the same Typst PDF in an off-screen iframe to open the browser's native print dialog
 * with logo, running headers and page numbers, falling back to `window.print()` on mobile browsers
 * without an inline PDF viewer.
 */
export function RoundExportActions({
  roundId,
  pdfFilename,
  device,
}: {
  roundId: string;
  pdfFilename: string;
  device?: Device;
}) {
  const [printing, setPrinting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const baseUrl = `/admin/rounds/${encodeURIComponent(roundId)}/pdf`;
  const pdfUrl = device === "mobile" ? `${baseUrl}?device=mobile` : baseUrl;
  const downloadUrl = device === "mobile" ? `${baseUrl}?device=mobile&download=1` : `${baseUrl}?download=1`;

  async function handlePrint() {
    setError(null);

    // Browsers without a built-in PDF viewer (e.g. phones) cannot print an embedded PDF iframe;
    // use the print-styled HTML page directly.
    if (typeof navigator !== "undefined" && "pdfViewerEnabled" in navigator && !navigator.pdfViewerEnabled) {
      window.print();
      return;
    }

    setPrinting(true);
    try {
      const res = await fetch(pdfUrl, { credentials: "same-origin" });
      if (!res.ok) {
        throw new Error("Nepodařilo se připravit dokument k tisku. Zkuste stránku obnovit.");
      }
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);

      const previous = document.getElementById("round-pdf-print-frame");
      previous?.remove();

      const iframe = document.createElement("iframe");
      iframe.id = "round-pdf-print-frame";
      iframe.title = "Tisk zprávy průzkumu";
      iframe.setAttribute("aria-hidden", "true");
      iframe.tabIndex = -1;
      iframe.style.position = "fixed";
      iframe.style.right = "0";
      iframe.style.bottom = "0";
      iframe.style.width = "1px";
      iframe.style.height = "1px";
      iframe.style.opacity = "0";
      iframe.style.pointerEvents = "none";
      iframe.style.border = "0";

      const cleanup = () => {
        setTimeout(() => {
          URL.revokeObjectURL(blobUrl);
          iframe.remove();
        }, 60_000);
      };

      iframe.onload = () => {
        // Give the browser's internal PDF viewer a moment to finish initialising before printing.
        setTimeout(() => {
          setPrinting(false);
          try {
            const win = iframe.contentWindow;
            if (win) {
              win.focus();
              win.print();
            } else {
              window.print();
            }
          } catch {
            window.print();
          }
          cleanup();
        }, 350);
      };

      iframe.src = blobUrl;
      document.body.appendChild(iframe);
    } catch (e) {
      setPrinting(false);
      setError(e instanceof Error ? e.message : "Dokument se nepodařilo připravit k tisku.");
    }
  }

  return (
    <div className="no-print flex flex-col items-start sm:items-end">
      <div className="flex flex-wrap items-center gap-2">
        <a href={downloadUrl} download={pdfFilename} className={ACTION_BTN}>
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            className="size-5 shrink-0 text-accent"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 3v12" />
            <path d="M7 10l5 5 5-5" />
            <path d="M5 21h14" />
          </svg>
          <span>Export do PDF</span>
        </a>
        <button type="button" onClick={handlePrint} disabled={printing} className={ACTION_BTN}>
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            className="size-5 shrink-0 text-accent"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 9V3h12v6" />
            <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
            <path d="M6 14h12v7H6z" />
          </svg>
          <span>{printing ? "Připravuji tisk…" : "Vytisknout"}</span>
        </button>
      </div>
      {error && <FormError>{error}</FormError>}
    </div>
  );
}
