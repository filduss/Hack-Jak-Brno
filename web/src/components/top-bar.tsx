import { logout } from "@/app/actions";

/** Minimal bar for signed-in screens. Leaving matters: hospital computers are shared. */
export function TopBar() {
  return (
    <header className="no-print mx-auto flex w-full max-w-4xl items-center justify-between px-5 pt-5 sm:px-8">
      <span className="text-base font-semibold text-ink-muted">Digital Ready</span>
      <form action={logout}>
        <button className="min-h-11 rounded-xl px-3 text-base text-ink-muted hover:bg-line/60 hover:text-ink">
          Odejít
        </button>
      </form>
    </header>
  );
}
