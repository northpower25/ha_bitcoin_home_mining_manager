import { describe, expect, it } from "vitest";
import {
  displayValue,
  formatDateTime,
  formatEntityValue,
  formatNumber,
} from "../src/formatter";
import type { HomeAssistant } from "../src/ha-types";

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

  it("scales normalized hashrates to familiar units", () => {
    expect(formatNumber(2_500_000_000, "en", "H/s")).toBe("2.5 GH/s");
    expect(formatNumber({ value: 12_000_000, unit: "H/s" }, "en")).toBe(
      "12 MH/s",
    );
  });

  it("uses Home Assistant state formatting for entity values", () => {
    const hass = {
      language: "de",
      states: {
        "sensor.hashrate": {
          state: "2.50",
          attributes: { unit_of_measurement: "GH/s", display_precision: 2 },
        },
      },
      connection: {
        sendMessagePromise: () => Promise.resolve({}),
        subscribeMessage: () => Promise.resolve(() => undefined),
      },
      formatEntityState: () => "2,5 GH/s",
    } as unknown as HomeAssistant;

    expect(
      formatEntityValue(
        hass,
        "sensor.hashrate",
        { value: 2_500_000_000, unit: "H/s" },
        "de",
      ),
    ).toBe("2,5 GH/s");
  });

  it("formats historical values instead of substituting the live entity state", () => {
    const hass = {
      language: "en",
      states: {
        "sensor.hashrate": {
          state: "99",
          attributes: { unit_of_measurement: "GH/s" },
        },
      },
      connection: {
        sendMessagePromise: () => Promise.resolve({}),
        subscribeMessage: () => Promise.resolve(() => undefined),
      },
    } as unknown as HomeAssistant;

    expect(
      formatEntityValue(
        hass,
        "sensor.hashrate",
        { value: 2.5, unit: "GH/s" },
        "en",
        2,
        false,
      ),
    ).toBe("2.5 GH/s");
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
