import { describe, expect, it } from "vitest";
import type { TestDefinition } from "../test-types";
import { testTexts, czechNbsp } from "./texts";

const baseDef = (over: Partial<TestDefinition> = {}): TestDefinition => ({
  id: "T",
  area: 1,
  level: 1,
  competences: [{ id: "1.1" }],
  ksa: ["skill"],
  aiLabel: "none",
  title: "Test",
  instruction: (v, r) => `desktop instruction ${v} ${r}`,
  help: (v, r) => `desktop help ${v} ${r}`,
  helpAfterMs: 1000,
  completion: "auto",
  retry: "reset",
  retryText: (v, r) => `desktop retry ${v} ${r}`,
  variantCount: 1,
  component: () => null,
  ...over,
});

describe("testTexts", () => {
  it("uses desktop texts on desktop and falls back to desktop on mobile without overrides", () => {
    const def = baseDef({
      mobile: { component: () => null },
    });
    expect(testTexts(def, 0, "medical", "desktop")).toEqual({
      instruction: "desktop instruction 0 medical",
      hint: undefined,
      help: "desktop help 0 medical",
      retryText: "desktop retry 0 medical",
    });
    expect(testTexts(def, 1, "administrative", "mobile")).toEqual({
      instruction: "desktop instruction 1 administrative",
      hint: undefined,
      help: "desktop help 1 administrative",
      retryText: "desktop retry 1 administrative",
    });
  });

  it("uses mobile overrides when present and preserves hint when undefined", () => {
    const def = baseDef({
      hint: () => "desktop hint",
      mobile: {
        component: () => null,
        instruction: () => "mobile instruction",
        help: () => "mobile help",
        retryText: () => "mobile retry",
      },
    });
    expect(testTexts(def, 0, "nonmedical", "mobile")).toEqual({
      instruction: "mobile instruction",
      hint: "desktop hint",
      help: "mobile help",
      retryText: "mobile retry",
    });
  });

  it("supports mobile hint override", () => {
    const def = baseDef({
      mobile: {
        component: () => null,
        hint: () => "mobile hint",
      },
    });
    expect(testTexts(def, 0, "nonmedical", "mobile").hint).toBe("mobile hint");
  });

  it("binds Czech single-letter prepositions and conjunctions with non-breaking spaces", () => {
    expect(czechNbsp("Pošlete soubor v chatu a k tomu vzkaz u sestry.")).toBe(
      "Pošlete soubor v\u00a0chatu a\u00a0k\u00a0tomu vzkaz u\u00a0sestry.",
    );
  });
});
