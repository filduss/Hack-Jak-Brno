"use client";
/** Centred toast inside the frame for end-of-task feedback like "Odesláno". */
export function SuccessFlash({ show, text }: { show: boolean; text: string }) {
  if (!show) return null;
  return (
    <div role="status" className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center">
      <div className="rounded-xl border-2 border-emerald-700 bg-emerald-50 px-8 py-4 text-2xl font-semibold text-emerald-900 shadow-xl">
        ✓ {text}
      </div>
    </div>
  );
}
