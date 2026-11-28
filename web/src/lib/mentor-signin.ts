// What /feedback shows after the Microsoft mentor sign-in (?mentor=…). Shared by the routes in src/app/mentor/ and the
// questionnaire, so the values never drift apart.
export const MENTOR_RESULTS = ["ulozeno", "bez-pristupu", "nedokonceno"] as const;
export type MentorResult = (typeof MENTOR_RESULTS)[number];

export function parseMentorResult(value: unknown): MentorResult | null {
  return MENTOR_RESULTS.find((r) => r === value) ?? null;
}

export const feedbackUrl = (result: MentorResult) => `/feedback?mentor=${result}`;
