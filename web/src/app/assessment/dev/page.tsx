import type { Metadata } from "next";
import { DevSandbox } from "@/assessment/shell/DevSandbox";

// Developer sandbox for the assessment tests (plans/tests/shared/shell.md §4). Dev only.
export const metadata: Metadata = { title: "Test sandbox · Digital Ready" };

export default function DevPage() {
  return (
    <main className="mx-auto w-full flex-1 px-5 py-8">
      <DevSandbox />
    </main>
  );
}
