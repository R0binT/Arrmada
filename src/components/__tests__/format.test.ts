import { formatEta } from "../format";

describe("formatEta", () => {
  it("formats seconds, minutes, hours, and days", () => {
    expect(formatEta(undefined)).toBe("—");
    expect(formatEta(12)).toBe("12s");
    expect(formatEta(600)).toBe("10m");
    expect(formatEta(3_600)).toBe("1h");
    expect(formatEta(3_661)).toBe("1h 1m");
    expect(formatEta(86_400)).toBe("1d");
    expect(formatEta(90_000)).toBe("1d 1h");
  });
});
