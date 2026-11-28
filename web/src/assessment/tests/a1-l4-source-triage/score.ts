import type { TestReport } from "../../test-types";

/** 1 = official source … 4 = social media post. The order is strict: one card per tier. */
export type Tier = 1 | 2 | 3 | 4;
export type Kind = "official" | "wiki" | "ai" | "social";
export const KIND_CS: Record<Kind, string> = {
  official: "Úřad",
  wiki: "Wikipedie",
  ai: "Odpověď AI",
  social: "Sociální síť",
};
export interface Card {
  id: string;
  kind: Kind;
  title: string;
  source: string;
  snippet: string;
  tier: Tier;
  isAi: boolean;
}
export interface VariantData {
  topic: string;
  cards: Card[];
  initialOrder: string[]; // never already sorted
}
export interface State {
  order: string[];
  moves: number;
}
export const initialState = (v: VariantData): State => ({ order: [...v.initialOrder], moves: 0 });

/** Move `id` to the position currently held by `targetId`. */
export function moveTo(s: State, id: string, targetId: string): State {
  if (id === targetId) return s;
  const without = s.order.filter((x) => x !== id);
  const idx = s.order.indexOf(targetId);
  without.splice(idx, 0, id);
  return { order: without, moves: s.moves + 1 };
}
/** Swap with the neighbour above (-1) or below (+1). */
export function nudge(s: State, id: string, dir: -1 | 1): State {
  const i = s.order.indexOf(id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= s.order.length) return s;
  const order = [...s.order];
  [order[i], order[j]] = [order[j], order[i]];
  return { order, moves: s.moves + 1 };
}

export function score(s: State, v: VariantData): TestReport {
  const tier = (id: string) => v.cards.find((c) => c.id === id)!.tier;
  let keyed = 0;
  let correct = 0;
  for (let i = 0; i < s.order.length; i++)
    for (let j = i + 1; j < s.order.length; j++) {
      const a = tier(s.order[i]);
      const b = tier(s.order[j]);
      if (a === b) continue;
      keyed++;
      if (a < b) correct++;
    }
  const aiCard = v.cards.find((c) => c.isAi)!.id;
  return {
    score: keyed ? correct / keyed : 0,
    details: {
      order: s.order,
      keyedPairsCorrect: correct,
      keyedPairs: keyed,
      aiPosition: s.order.indexOf(aiCard) + 1,
      aiOnTop: s.order[0] === aiCard,
      moves: s.moves,
    },
  };
}

/** Marked wrong buttons: the component calls fail(id); each one ends the test at once (one try).
 *  id → what the person did, for the detailed results. */
export const WRONG_ACTIONS = {} as const satisfies Record<string, string>;
