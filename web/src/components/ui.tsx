// Shared building blocks. Keep every screen to: one heading, one short line, one main action.
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

/**
 * Centred single-column page. `center` vertically centres short screens (code, Level 0).
 * `tight` trims the vertical padding for screens that must fit a 1366×768 laptop without scrolling.
 */
export function Screen({
  children,
  center = false,
  wide = false,
  tight = false,
}: {
  children: ReactNode;
  center?: boolean;
  wide?: boolean;
  tight?: boolean;
}) {
  return (
    <main
      className={`mx-auto flex w-full flex-1 flex-col px-5 sm:px-8 ${tight ? "py-6" : "py-10 sm:py-16"} ${
        wide ? "max-w-4xl" : "max-w-xl"
      } ${center ? "justify-center" : ""}`}
    >
      {children}
    </main>
  );
}

export function Heading({ children }: { children: ReactNode }) {
  return <h1 className="text-[2rem] leading-tight font-semibold tracking-tight sm:text-[2.4rem]">{children}</h1>;
}

export function Lead({ children }: { children: ReactNode }) {
  return <p className="mt-3 text-lg text-ink-muted">{children}</p>;
}

const BUTTON_BASE =
  "inline-flex min-h-14 w-full items-center justify-center rounded-2xl px-6 text-lg font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40";

const BUTTON_VARIANT = {
  primary: "bg-accent text-white hover:bg-accent-strong active:bg-accent-strong",
  secondary: "border border-line-strong bg-surface text-ink hover:bg-canvas",
  quiet: "text-accent hover:bg-accent-soft",
};

type Variant = keyof typeof BUTTON_VARIANT;

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ComponentProps<"button"> & { variant?: Variant }) {
  return <button className={`${BUTTON_BASE} ${BUTTON_VARIANT[variant]} ${className}`} {...props} />;
}

export function ButtonLink({
  variant = "primary",
  className = "",
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={`${BUTTON_BASE} ${BUTTON_VARIANT[variant]} ${className}`} {...props} />;
}

/** Text inputs: large, with a soft accent halo on focus instead of the default ring. */
export const INPUT_CLASS =
  "w-full rounded-2xl border border-line-strong bg-surface px-5 text-lg transition-shadow placeholder:text-ink-muted/70 focus:border-accent focus:ring-4 focus:ring-accent/20 focus:outline-none";

/** Friendly inline error, announced to screen readers. */
export function FormError({ children }: { children?: ReactNode }) {
  if (!children) return null;
  return (
    <p role="alert" className="mt-3 rounded-xl bg-attention-soft px-4 py-3 text-base text-attention">
      {children}
    </p>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-3xl border border-line bg-surface p-6 ${className}`}>{children}</div>;
}
