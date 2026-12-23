import { describe, expect, it } from "vitest";
import { displayValue, formatDateTime, formatNumber } from "../src/formatter";

describe("formatters", () => {
  it("keeps unknown distinct from zero", () => {
    expect(formatNumber(null, "en", "W")).toBe("Unknown");
    expect(formatNumber(0, "en", "W")).toBe("0 W");
    expect(formatNumber(Number.NaN, "de", "W")).toBe("Unbekannt");
  });

  it("uses a measurement unit", () => {
    expect(formatNumber({ value: 12.345, unit: "TH/s" }, "en")).toBe(
      "12.35 TH/s",
    );
  });

  it("formats primitive and unavailable values", () => {
    expect(displayValue("temperature", 42, "de")).toBe("42 °C");
    expect(displayValue("power", undefined, "en")).toBe("Unknown");
    expect(formatDateTime(null, "en")).toBe("Unknown");
    expect(formatDateTime("not-a-date", "de")).toBe("Unbekannt");
  });

  it("renders nested provider projections without coercing unknown to zero", () => {
    expect(
      displayValue(
        "prices",
        [{ currency: "USD", value: 50000 }, null],
        "en",
      ),
    ).toBe("currency: USD, value: 50,000 • Unknown");
  });
});
