import { describe, expect, it } from "vitest";
import { summarizeFeedback, type FeedbackRow } from "./feedback-summary";

const row = (r: Partial<FeedbackRow>): FeedbackRow => ({ band: "middle", changeFeeling: null, rating: null, comment: null, ...r });

describe("summarizeFeedback", () => {
  it("hides everything below the minimum group size", () => {
    expect(summarizeFeedback([row({ rating: 5 }), row({ rating: 4 })], 5)).toEqual({ suppressed: true });
  });

  it("averages stars and counts them per star", () => {
    const s = summarizeFeedback([5, 4, 4, 3, 5].map((rating) => row({ rating })), 5);
    expect(s.suppressed).toBe(false);
    if (s.suppressed) return;
    expect(s.ratings).toEqual({ count: 5, average: 4.2, perStar: { 1: 0, 2: 0, 3: 1, 4: 2, 5: 2 } });
  });

  it("hides stars and feelings that too few people answered", () => {
    const rows = [row({ rating: 5 }), row({ band: "support", changeFeeling: "calm" }), row({}), row({}), row({ comment: "Díky" })];
    const s = summarizeFeedback(rows, 5);
    if (s.suppressed) throw new Error("should not be suppressed");
    expect(s.responses).toBe(5);
    expect(s.ratings).toBeNull();
    expect(s.feelings).toBeNull();
    expect(s.comments).toEqual(["Díky"]);
  });

  it("counts feelings of the support band only", () => {
    const rows = [
      ...["some_worries", "some_worries", "calm", "unsure", "big_worries"].map((f) => row({ band: "support", changeFeeling: f })),
      row({ band: "share", changeFeeling: "calm" }),
    ];
    const s = summarizeFeedback(rows, 5);
    if (s.suppressed) throw new Error("should not be suppressed");
    expect(s.feelings?.count).toBe(5);
    expect(s.feelings?.per).toEqual({ looking_forward: 0, calm: 1, some_worries: 2, big_worries: 1, unsure: 1 });
  });

  it("counts which question set each response got, ignoring unknown values", () => {
    const rows = [row({ band: "support" }), row({ band: "support" }), row({}), row({ band: "share" }), row({ band: "old" })];
    const s = summarizeFeedback(rows, 5);
    if (s.suppressed) throw new Error("should not be suppressed");
    expect(s.bands).toEqual({ support: 2, middle: 1, share: 1 });
  });
});
