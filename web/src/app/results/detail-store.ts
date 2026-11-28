// The detailed task reports of the run that just ended, held only in this tab's memory (like the
// run pass in src/app/run-gate.tsx). Never sent to the server, never written to browser storage:
// a reload, "Odejít" or closing the tab drops them, and the detailed view then shows only what the
// server keeps (task, level, outcome). Shape and purpose: src/assessment/result-detail.ts.
import type { DetailRecord } from "@/assessment/result-detail";

let records: DetailRecord[] | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function rememberResultDetails(r: DetailRecord[]) {
  records = r;
  emit();
}

export function forgetResultDetails() {
  if (records === null) return;
  records = null;
  emit();
}

export function subscribeResultDetails(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function resultDetailsSnapshot(): DetailRecord[] | null {
  return records;
}
