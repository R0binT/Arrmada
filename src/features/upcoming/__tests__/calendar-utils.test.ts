import {
  addMonths,
  mondayIndex,
  startOfMonth,
  toDayKey,
} from "@/features/upcoming/calendar-utils";

describe("startOfMonth", () => {
  it("snaps to the first day of the month", () => {
    const result = startOfMonth(new Date(2024, 8, 9));
    expect(result.getFullYear()).toBe(2024);
    expect(result.getMonth()).toBe(8);
    expect(result.getDate()).toBe(1);
  });

  it("keeps the same month across midnight boundaries", () => {
    const result = startOfMonth(new Date(2024, 11, 31));
    expect(result.getMonth()).toBe(11);
    expect(result.getDate()).toBe(1);
  });
});

describe("addMonths", () => {
  it("always lands on the first day", () => {
    const result = addMonths(new Date(2024, 5, 15), 2);
    expect(result.getFullYear()).toBe(2024);
    expect(result.getMonth()).toBe(7);
    expect(result.getDate()).toBe(1);
  });

  it("rolls the year forward", () => {
    const result = addMonths(new Date(2024, 11, 29), 1);
    expect(result.getFullYear()).toBe(2025);
    expect(result.getMonth()).toBe(0);
    expect(result.getDate()).toBe(1);
  });

  it("rolls the year backward", () => {
    const result = addMonths(new Date(2024, 0, 15), -1);
    expect(result.getFullYear()).toBe(2023);
    expect(result.getMonth()).toBe(11);
    expect(result.getDate()).toBe(1);
  });

  it("supports zero delta", () => {
    const result = addMonths(new Date(2024, 8, 9), 0);
    expect(result.getMonth()).toBe(8);
    expect(result.getDate()).toBe(1);
  });
});

describe("toDayKey", () => {
  it("pads month and day", () => {
    expect(toDayKey(new Date(2024, 0, 5))).toBe("2024-01-05");
  });

  it("formats two-digit month and day", () => {
    expect(toDayKey(new Date(2024, 8, 9))).toBe("2024-09-09");
  });

  it("uses local time, not UTC", () => {
    // 2024-01-01T00:00 local; a UTC-based implementation could shift the day.
    const date = new Date(2024, 0, 1, 12, 0);
    expect(toDayKey(date)).toBe("2024-01-01");
  });
});

describe("mondayIndex", () => {
  it("maps Monday to 0", () => {
    // 2024-01-01 was a Monday.
    expect(mondayIndex(new Date(2024, 0, 1))).toBe(0);
  });

  it("maps Tuesday to 1", () => {
    expect(mondayIndex(new Date(2024, 0, 2))).toBe(1);
  });

  it("maps Saturday to 5", () => {
    expect(mondayIndex(new Date(2024, 0, 6))).toBe(5);
  });

  it("maps Sunday to 6", () => {
    expect(mondayIndex(new Date(2024, 0, 7))).toBe(6);
  });
});