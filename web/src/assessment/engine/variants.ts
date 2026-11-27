import { hashString, mulberry32 } from "./random";

/** Pick a variant not yet used in this attempt. attemptSeed is random per attempt (runner). */
export function pickVariant(testId: string, variantCount: number, used: ReadonlySet<number>, attemptSeed: number): number {
  const all = Array.from({ length: variantCount }, (_, i) => i);
  const free = all.filter((i) => !used.has(i));
  const pool = free.length ? free : all;
  const rand = mulberry32(attemptSeed ^ hashString(testId) ^ used.size);
  return pool[Math.floor(rand() * pool.length)];
}
