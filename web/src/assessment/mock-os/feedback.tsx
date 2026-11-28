"use client";
/** Centred frosted capsule inside the frame for neutral system confirmations like "Odesláno" or "Přesunuto". */
export function SuccessFlash({ show, text }: { show: boolean; text: string }) {
  if (!show) return null;
  return (
    <div role="status" className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center">
      <div className="os-pop-in rounded-2xl bg-slate-900/90 px-6 py-3.5 text-lg font-medium text-white shadow-2xl backdrop-blur-md">
        {text}
      </div>
    </div>
  );
}
