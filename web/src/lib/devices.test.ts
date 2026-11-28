import { describe, expect, it } from "vitest";
import { DEVICE_LABEL_CS, DEVICE_ON_CS, DEVICES, isDevice, parseDevice } from "./devices";

describe("devices", () => {
  it("has exactly two layouts with Czech labels", () => {
    expect(DEVICES).toEqual(["desktop", "mobile"]);
    expect(DEVICES.map((d) => DEVICE_LABEL_CS[d])).toEqual(["Počítač", "Telefon"]);
    expect(DEVICES.map((d) => DEVICE_ON_CS[d])).toEqual(["na počítači", "na telefonu"]);
  });

  it("accepts only the two stored values", () => {
    for (const d of DEVICES) expect(isDevice(d)).toBe(true);
    for (const bad of ["", "tablet", "Desktop", "MOBILE", null, undefined, 1]) expect(isDevice(bad)).toBe(false);
  });

  it("parses search params with desktop fallback", () => {
    expect(parseDevice("mobile")).toBe("mobile");
    expect(parseDevice("desktop")).toBe("desktop");
    expect(parseDevice(["mobile"])).toBe("mobile");
    expect(parseDevice(["desktop", "mobile"])).toBe("desktop");
    expect(parseDevice(undefined)).toBe("desktop");
    expect(parseDevice("tablet")).toBe("desktop");
    expect(parseDevice([])).toBe("desktop");
  });
});

