import type { Metadata } from "next";
import { RunDev } from "./run-dev";

// Full adaptive run of the task engine, without the database (dev only, always shows Level 0).
export const metadata: Metadata = { title: "Full run · Digital Ready" };

export default function RunPage() {
  return (
    <main className="mx-auto w-full flex-1 px-5 py-8">
      <RunDev />
    </main>
  );
}
