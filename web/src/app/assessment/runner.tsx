"use client";
// The assessment flow. For now it runs only Stage 1 (warm-up), which is not scored or stored.
// The adaptive mock-PC tests (later Stages) run on /assessment/dev until they are wired back in.
import { Stage1 } from "@/assessment/stages/stage1/Stage1";

export function PlatformRunner() {
  return <Stage1 />;
}
