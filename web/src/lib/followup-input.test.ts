import { describe, expect, it } from "vitest";
import { COMMENT_MAX_LENGTH, hasFeedback, NAME_MAX_LENGTH, parseFollowupInput } from "./followup-input";

describe("parseFollowupInput", () => {
  it("turns anything unexpected into null", () => {
    expect(parseFollowupInput(null)).toEqual({
      changeFeeling: null,
      rating: null,
      comment: null,
      mentorName: null,
      mentorConsent: false,
    });
    expect(parseFollowupInput({ changeFeeling: "angry", rating: 7, comment: 3, mentorName: {}, mentorConsent: "yes" })).toEqual({
      changeFeeling: null,
      rating: null,
      comment: null,
      mentorName: null,
      mentorConsent: false,
    });
  });

  it("accepts ratings 1–5 as whole numbers only", () => {
    expect(parseFollowupInput({ rating: 1 }).rating).toBe(1);
    expect(parseFollowupInput({ rating: 5 }).rating).toBe(5);
    expect(parseFollowupInput({ rating: 0 }).rating).toBeNull();
    expect(parseFollowupInput({ rating: 2.5 }).rating).toBeNull();
    expect(parseFollowupInput({ rating: "4" }).rating).toBeNull();
  });

  it("counts only an explicit true as mentor consent", () => {
    expect(parseFollowupInput({ mentorConsent: true }).mentorConsent).toBe(true);
    expect(parseFollowupInput({ mentorConsent: 1 }).mentorConsent).toBe(false);
    expect(parseFollowupInput({ mentorConsent: "true" }).mentorConsent).toBe(false);
    expect(parseFollowupInput({}).mentorConsent).toBe(false);
  });

  it("keeps known feelings", () => {
    expect(parseFollowupInput({ changeFeeling: "some_worries" }).changeFeeling).toBe("some_worries");
  });

  it("trims and caps texts; blank becomes null", () => {
    expect(parseFollowupInput({ comment: "   " }).comment).toBeNull();
    expect(parseFollowupInput({ comment: " a\r\nb " }).comment).toBe("a\nb");
    expect(parseFollowupInput({ comment: "x".repeat(2000) }).comment).toHaveLength(COMMENT_MAX_LENGTH);
    expect(parseFollowupInput({ mentorName: "  Jana   Vymyšlená " }).mentorName).toBe("Jana Vymyšlená");
    expect(parseFollowupInput({ mentorName: "y".repeat(200) }).mentorName).toHaveLength(NAME_MAX_LENGTH);
  });
});

describe("hasFeedback", () => {
  it("ignores the mentor name (stored elsewhere)", () => {
    expect(hasFeedback(parseFollowupInput({ mentorName: "Jana" }))).toBe(false);
    expect(hasFeedback(parseFollowupInput({ rating: 4 }))).toBe(true);
  });
});
