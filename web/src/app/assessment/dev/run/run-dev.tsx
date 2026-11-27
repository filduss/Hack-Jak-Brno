"use client";
import { AssessmentRunner } from "@/assessment/shell/AssessmentRunner";

export function RunDev() {
  if (process.env.NODE_ENV === "production") return <p>Not available</p>;
  return <AssessmentRunner forceGate onDone={(s) => console.info("assessment summary", s)} />;
}
