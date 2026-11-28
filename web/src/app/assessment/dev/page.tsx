import type { Metadata } from "next";
import { DevSandbox } from "@/assessment/shell/DevSandbox";

// Developer sandbox for the assessment tests (plans/tests/shared/shell.md §4). Dev only.
export const metadata: Metadata = { title: "Test sandbox · Myška" };

export default function DevPage() {
  return (
    // Not <main>: TestFrame renders the Stage layout, which brings its own <main>.
    <div className="mx-auto w-full flex-1 px-5 py-8">
      <DevSandbox />
    </div>
  );
}
