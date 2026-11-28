import { describe, expect, it } from "vitest";
import {
  COMMENT_MAX_LENGTH,
  hasFeedback,
  isValidContact,
  mentorFromAccount,
  NAME_MAX_LENGTH,
  parseFollowupInput,
} from "./followup-input";

describe("parseFollowupInput", () => {
  it("turns anything unexpected into null", () => {
    expect(parseFollowupInput(null)).toEqual({
      changeFeeling: null,
      rating: null,
      comment: null,
      mentorName: null,
      mentorContact: null,
      mentorConsent: false,
    });
    expect(
      parseFollowupInput({ changeFeeling: "angry", rating: 7, comment: 3, mentorName: {}, mentorConsent: "yes" }),
    ).toEqual({
      changeFeeling: null,
      rating: null,
      comment: null,
      mentorName: null,
      mentorContact: null,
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

describe("mentor contact", () => {
  it("accepts an e-mail or a phone number", () => {
    for (const ok of [
      "jmeno@fnbrno.cz",
      "a.b@example.com",
      "532 23 1111",
      "+420 777 123 456",
      "777123456",
      "(+420) 532-231-111",
    ])
      expect(isValidContact(ok), ok).toBe(true);
  });

  it("rejects free text and too short or too long numbers", () => {
    for (const bad of ["zavolejte mi", "jmeno@fnbrno", "12345", "1234567890123456", "777 12 34 56 nebo e-mail", ""])
      expect(isValidContact(bad), bad).toBe(false);
  });

  it("stores only a valid contact, trimmed", () => {
    expect(parseFollowupInput({ mentorContact: "  jmeno@fnbrno.cz " }).mentorContact).toBe("jmeno@fnbrno.cz");
    expect(parseFollowupInput({ mentorContact: "kdykoli po obědě" }).mentorContact).toBeNull();
    expect(parseFollowupInput({ mentorContact: 777123456 }).mentorContact).toBeNull();
  });
});

describe("mentorFromAccount", () => {
  it("keeps the account name and a lower-cased work e-mail", () => {
    expect(mentorFromAccount("  Jana   Testová ", "Jana.Testova@Example.cz")).toEqual({
      name: "Jana Testová",
      contact: "jana.testova@example.cz",
    });
  });

  it("drops a sign-in name that is not an e-mail, and refuses a missing name", () => {
    expect(mentorFromAccount("Jana Testová", "jtestova")).toEqual({ name: "Jana Testová", contact: null });
    expect(mentorFromAccount("Jana Testová", undefined)).toEqual({ name: "Jana Testová", contact: null });
    expect(mentorFromAccount("   ", "a@b.cz")).toBeNull();
    expect(mentorFromAccount(42, "a@b.cz")).toBeNull();
  });

  it("caps the name length like typed input", () => {
    expect(mentorFromAccount("x".repeat(200), null)?.name).toHaveLength(NAME_MAX_LENGTH);
  });
});
