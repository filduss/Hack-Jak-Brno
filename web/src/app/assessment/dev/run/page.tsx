import type { Metadata } from "next";
import { RunDev } from "./run-dev";

// Full adaptive run of the task engine, without the database (dev only, always shows Level 0).
export const metadata: Metadata = { title: "Full run · Myška" };

export default function RunPage() {
  return (
    // A flex column, so the Stage layout of each test gets the full height (and its own <main>).
    <div className="flex w-full flex-1 flex-col">
      <RunDev />
    </div>
  );
}
