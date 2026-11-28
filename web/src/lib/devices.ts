// Which layout an attempt ran on. Same values as the run Layout (src/assessment/test-types.ts).
import type { Layout } from "@/assessment/test-types";

export type Device = Layout;
export const DEVICES: readonly Device[] = ["desktop", "mobile"];
export const DEVICE_LABEL_CS: Record<Device, string> = { desktop: "Počítač", mobile: "Telefon" };
/** "na počítači" / "na telefonu", for sentences. */
export const DEVICE_ON_CS: Record<Device, string> = { desktop: "na počítači", mobile: "na telefonu" };

export function isDevice(v: unknown): v is Device {
  return v === "desktop" || v === "mobile";
}

/** From a search param (string | string[] | undefined). Anything else falls back to desktop. */
export function parseDevice(v: unknown): Device {
  const first = Array.isArray(v) ? v[0] : v;
  return isDevice(first) ? first : "desktop";
}

