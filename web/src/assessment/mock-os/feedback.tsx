"use client";
/** Centred toast inside the frame for neutral system confirmations like "Odesláno" or "Přesunuto". */
export function SuccessFlash({ show, text }: { show: boolean; text: string }) {
  if (!show) return null;
  return (
    <div role="status" className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center">
      <div className="rounded-xl bg-slate-800 px-6 py-3.5 text-xl font-medium text-white shadow-xl">
        {text}
      </div>
    </div>
  );
}
