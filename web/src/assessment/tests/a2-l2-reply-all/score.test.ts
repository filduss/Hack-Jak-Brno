import { describe, expect, it } from "vitest";
import { mailById, VARIANTS } from "./variants";
import { initialState, recipients, score, type Choice } from "./score";

const v = VARIANTS[0];
const on = (choiceOn: string, choice: Choice) => ({ openId: choiceOn, choice, choiceOn });

describe("A2-L2 reply-all score", () => {
  it("reply on the training mail → 1", () => expect(score(on(v.targetId, "reply"), v).score).toBe(1));
  it.each(["replyAll", "forward"] as Choice[])("%s on the training mail → 0", (c) => expect(score(on(v.targetId, c), v).score).toBe(0));
  it("reply on the mail open at the start → 0", () => expect(score(on(v.startId, "reply"), v).score).toBe(0));
  it("no choice → 0", () => expect(score(initialState(v), v).score).toBe(0));
  it("starts on another mail; the training mail is unread", () => {
    expect(initialState(v).openId).not.toBe(v.targetId);
    expect(mailById(v, v.targetId).unread).toBe(true);
  });
  it("reply goes only to the sender, reply all adds the others", () => {
    const m = mailById(v, v.targetId);
    expect(recipients("reply", m)).toBe(m.fromName);
    expect(recipients("replyAll", m)).toContain(m.others);
  });
});
