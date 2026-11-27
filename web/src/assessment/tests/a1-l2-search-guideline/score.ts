import type { TestReport } from "../../test-types";
import { normalize } from "../_shared";

export type DocType = "standard" | "form" | "presentation";
export type DocState = "valid" | "archive" | "draft";
export type DocRole = "correct" | "draft" | "archived" | "related" | "other";
export interface Doc {
  id: string;
  title: string;
  type: DocType;
  state: DocState;
  date: string; // display date
  sortKey: string; // ISO-like, for "Nejnovější"
  author: string;
  role: DocRole;
  relevance: number;
}
export interface VariantData {
  instruction: string;
  keyword: string;
  docs: Doc[];
}
export interface State {
  query: string;
  typeFilter: DocType | "all";
  stateFilter: DocState | "all";
  sort: "relevance" | "newest";
  queries: string[]; // distinct queries committed (Enter or 600 ms debounce)
  filtersUsed: string[]; // e.g. ["state:valid", "type:standard"]
  opened: string | null;
}
export const initialState = (): State => ({ query: "", typeFilter: "all", stateFilter: "all", sort: "relevance", queries: [], filtersUsed: [], opened: null });

export const MIN_QUERY = 3;

/** Search results for the current query and filters (empty until the query has ≥ 3 characters). */
export function filterDocs(v: VariantData, s: Pick<State, "query" | "typeFilter" | "stateFilter" | "sort">): Doc[] {
  const q = normalize(s.query).trim();
  if (q.length < MIN_QUERY) return [];
  const out = v.docs
    .filter((d) => normalize(d.title).includes(q))
    .filter((d) => s.typeFilter === "all" || d.type === s.typeFilter)
    .filter((d) => s.stateFilter === "all" || d.state === s.stateFilter);
  return out.sort((a, b) => (s.sort === "relevance" ? a.relevance - b.relevance : b.sortKey.localeCompare(a.sortKey)));
}

const VALUE: Record<DocRole, number> = { correct: 1, draft: 0.3, archived: 0.3, related: 0.2, other: 0 };

export function score(s: State, v: VariantData): TestReport {
  const doc = v.docs.find((d) => d.id === s.opened);
  return {
    score: doc ? VALUE[doc.role] : 0,
    details: { opened: s.opened, openedRole: doc?.role ?? null, queryCount: s.queries.length, filtersUsed: s.filtersUsed, sortUsed: s.sort !== "relevance" },
  };
}
