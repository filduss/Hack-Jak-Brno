import { logout } from "@/app/actions";

/** Minimal bar for signed-in screens. Leaving matters: hospital computers are shared. */
export function TopBar() {
  return (
    <header className="no-print mx-auto flex w-full max-w-4xl items-center justify-between gap-4 px-5 pt-6 sm:px-8">
      <BrandMark />
      <LeaveForm />
    </header>
  );
}

/** The mouse logo with the name. `small` for the mobile test screen, where the task gets the room. */
export function BrandMark({ small = false }: { small?: boolean }) {
  const size = small ? 38 : 48;
  return (
    <span
      className={`flex items-center font-semibold text-ink ${
        small ? "gap-2.5 text-xl tracking-tight" : "gap-3 text-2xl"
      }`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- tiny static SVG, no optimisation needed */}
      <img src="/myska.svg" alt="" width={size} height={size} />
      Myška
    </span>
  );
}

/** "Odejít": ends the session (shared computers). Usable from server and client components. */
export function LeaveForm({ small = false }: { small?: boolean }) {
  return (
    <form action={logout} className="no-print">
      <LeaveButton small={small}>Odejít</LeaveButton>
    </form>
  );
}

/** Soft, filled "leave" button with an exit icon. Secondary to the screen's main action, but easy to find. */
export function LeaveButton({ children, small = false }: { children: string; small?: boolean }) {
  return (
    <button
      className={`inline-flex items-center gap-2 rounded-2xl bg-accent-soft font-semibold whitespace-nowrap text-accent-strong transition-colors hover:bg-need-3 ${
        small ? "min-h-12 px-4 text-lg" : "min-h-14 px-4 text-lg sm:px-5 sm:text-xl"
      }`}
    >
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
