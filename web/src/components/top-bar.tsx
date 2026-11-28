import { logout } from "@/app/actions";

/** Minimal bar for signed-in screens. Leaving matters: hospital computers are shared. */
export function TopBar() {
  return (
    <header className="no-print mx-auto flex w-full max-w-4xl items-center justify-between gap-4 px-5 pt-6 sm:px-8">
      <span className="flex items-center gap-3 text-2xl font-semibold text-ink">
        {/* eslint-disable-next-line @next/next/no-img-element -- tiny static SVG, no optimisation needed */}
        <img src="/myska.svg" alt="" width={48} height={48} />
        Myška
      </span>
      <form action={logout}>
        <LeaveButton>Odejít</LeaveButton>
      </form>
    </header>
  );
}

/** Soft, filled "leave" button with an exit icon. Secondary to the screen's main action, but easy to find. */
export function LeaveButton({ children }: { children: string }) {
  return (
    <button className="inline-flex min-h-14 items-center gap-2 rounded-2xl bg-accent-soft px-4 text-lg font-semibold whitespace-nowrap text-accent-strong transition-colors hover:bg-need-3 sm:px-5 sm:text-xl">
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="size-6"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4" />
        <path d="M15 8l4 4-4 4" />
        <path d="M19 12H8" />
      </svg>
      {children}
    </button>
  );
}
