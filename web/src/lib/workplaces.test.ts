import { describe, expect, it } from "vitest";
import { hasPhrase } from "./workplace-phrases";
import {
  DEFAULT_WORKPLACES,
  WORKPLACE_NAME_MAX,
  isDefaultWorkplace,
  normalizeWorkplaceName,
  parseWorkplaceSelection,
  workplaceNameKey,
  workplaceScreenMode,
} from "./workplaces";

describe("DEFAULT_WORKPLACES", () => {
  it("every default workplace has a Czech sentence phrase", () => {
    for (const w of DEFAULT_WORKPLACES) {
      expect(hasPhrase(w.code)).toBe(true);
    }
  });
});

describe("isDefaultWorkplace", () => {
  it("recognises defaults by flag or code", () => {
    expect(isDefaultWorkplace({ code: "LUZ", isDefault: false })).toBe(true);
    expect(isDefaultWorkplace({ code: "CUSTOM_1", isDefault: true })).toBe(true);
    expect(isDefaultWorkplace({ code: "CUSTOM_1", isDefault: false })).toBe(false);
  });
});

describe("workplaceScreenMode", () => {
  it("uses sentence mode when all workplaces are defaults", () => {
    expect(workplaceScreenMode(DEFAULT_WORKPLACES)).toBe("sentence");
    expect(workplaceScreenMode([{ code: "LUZ" }, { code: "AMB" }])).toBe("sentence");
  });

  it("uses list mode when any custom workplace is included", () => {
    expect(workplaceScreenMode([{ code: "CUSTOM_ABC" }])).toBe("list");
    expect(workplaceScreenMode([{ code: "LUZ" }, { code: "CUSTOM_ABC" }])).toBe("list");
    expect(workplaceScreenMode([])).toBe("list");
  });
});

describe("normalizeWorkplaceName & workplaceNameKey", () => {
  it("trims, collapses spaces, and folds Czech case", () => {
    expect(normalizeWorkplaceName("  Ústav   soudního  lékařství  ")).toBe("Ústav soudního lékařství");
    expect(workplaceNameKey("Česká Lékárna")).toBe(workplaceNameKey("česká   lékárna"));
  });
});

describe("parseWorkplaceSelection", () => {
  it("parses valid selected ids and deduplicates custom names case-insensitively", () => {
    const fd = new FormData();
    fd.append("workplaceId", "wp1");
    fd.append("workplaceId", "wp1");
    fd.append("workplaceId", " wp2 ");
    fd.append("customWorkplace", "  Lékárna  ");
    fd.append("customWorkplace", "lékárna");
    fd.append("customWorkplace", "   ");
    fd.append("customWorkplace", "Klinická farmacie");

    const parsed = parseWorkplaceSelection(fd);
    expect(parsed).toEqual({
      selectedIds: ["wp1", "wp2"],
      customNames: ["Lékárna", "Klinická farmacie"],
    });
  });

  it("rejects names longer than WORKPLACE_NAME_MAX", () => {
    const fd = new FormData();
    fd.append("customWorkplace", "a".repeat(WORKPLACE_NAME_MAX + 1));
    const parsed = parseWorkplaceSelection(fd);
    expect(parsed.error).toContain(String(WORKPLACE_NAME_MAX));
  });

  it("rejects an empty selection", () => {
    const fd = new FormData();
    fd.append("customWorkplace", "   ");
    const parsed = parseWorkplaceSelection(fd);
    expect(parsed.error).toBeDefined();
  });
});
