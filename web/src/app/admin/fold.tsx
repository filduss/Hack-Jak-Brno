// Folding parts for the admin pages: native <details>, so they work without JS and with any keyboard
// or screen reader. A closed fold still says what is inside (title + teaser). `data-fold` lets
// "Rozbalit vše" and printing find them (fold-controls.tsx).
import type { ReactNode } from "react";

const RESET = "cursor-pointer list-none [&::-webkit-details-marker]:hidden";

function Chevron({ className }: { className: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 text-ink-muted transition-transform ${className}`}
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

/** A whole page section that folds. Consecutive FoldSections read as a ruled list. */
export function FoldSection({
  id,
  title,
  teaser,
  open = false,
  children,
}: {
  id?: string;
  title: string;
  teaser?: ReactNode;
  open?: boolean;
  children: ReactNode;
}) {
  return (
    <details
      id={id}
      open={open}
      data-fold
      className="group/section mt-8 scroll-mt-24 border-t border-line pt-2 xl:scroll-mt-6"
    >
      <summary
        className={`${RESET} -mx-3 flex min-h-14 items-center justify-between gap-4 rounded-2xl px-3 py-3 hover:bg-surface`}
      >
        <span className="min-w-0">
          <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
          {teaser && <span className="mt-0.5 block text-base text-ink-muted">{teaser}</span>}
        </span>
        <Chevron className="size-6 group-open/section:rotate-180" />
      </summary>
      <div className="pb-4">{children}</div>
    </details>
  );
}

/** One item of an accordion list (focus areas, improvement areas). Put it inside an <li>. */
export function FoldCard({
  id,
  title,
  teaser,
  aside,
  open = false,
  children,
}: {
  id?: string;
  title: ReactNode;
  teaser?: ReactNode;
  aside?: ReactNode;
  open?: boolean;
  children: ReactNode;
}) {
  return (
    <details
      id={id}
      open={open}
      data-fold
      className="group/card scroll-mt-24 rounded-3xl border border-line bg-surface break-inside-avoid xl:scroll-mt-6"
    >
      <summary className={`${RESET} flex min-h-14 items-center gap-3 rounded-3xl px-5 py-4 sm:px-6`}>
        <span className="min-w-0 flex-1">
          <h3 className="text-xl font-semibold">{title}</h3>
          {teaser && <span className="mt-0.5 block text-base text-ink-muted">{teaser}</span>}
        </span>
        {aside}
        <Chevron className="size-6 group-open/card:rotate-180" />
      </summary>
      <div className="border-t border-line px-5 pt-4 pb-5 sm:px-6">{children}</div>
    </details>
  );
}

/** Small accent link that unfolds extra text in place: method notes, sources, long explanations. */
export function More({
  label = "Co to znamená?",
  className = "mt-2",
  bodyClassName = "text-ink-muted",
  children,
}: {
  label?: string;
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
}) {
  return (
    <details data-fold className={`group/more ${className}`}>
      <summary
        className={`${RESET} inline-flex min-h-11 items-center gap-1.5 rounded-xl text-base font-medium text-accent`}
      >
        {label}
        <Chevron className="size-5 group-open/more:rotate-180" />
      </summary>
      <div className={`mt-1 space-y-2 text-base ${bodyClassName}`}>{children}</div>
    </details>
  );
}
