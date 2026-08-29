import { describe, expect, it } from "vitest";
import { formatPrice, formatSymbol, isPriceUpdate } from "../price-feed";

describe("formatPrice", () => {
  it("formats a numeric string price with two decimals and thousands separators", () => {
    expect(formatPrice("79805.83")).toBe("$79,805.83");
  });

  it("pads a whole number with two decimal places", () => {
    expect(formatPrice("100")).toBe("$100.00");
  });

  it("returns a placeholder for a non-numeric input", () => {
    expect(formatPrice("not-a-number")).toBe("—");
  });
});

describe("formatSymbol", () => {
  it("uppercases and trims the symbol", () => {
    expect(formatSymbol(" btcusdt ")).toBe("BTCUSDT");
  });
});

describe("isPriceUpdate", () => {
  it("accepts a well-formed price update", () => {
    expect(
      isPriceUpdate({ symbol: "BTCUSDT", price: "100", timestamp: 123 })
    ).toBe(true);
  });

  it("rejects a payload missing required fields", () => {
    expect(isPriceUpdate({ symbol: "BTCUSDT" })).toBe(false);
  });

  it("rejects non-object payloads", () => {
    expect(isPriceUpdate("not an object")).toBe(false);
    expect(isPriceUpdate(null)).toBe(false);
    expect(isPriceUpdate(42)).toBe(false);
  });

  it("rejects a payload with the wrong field types", () => {
    expect(
      isPriceUpdate({ symbol: 1, price: "100", timestamp: 123 })
    ).toBe(false);
  });
});
