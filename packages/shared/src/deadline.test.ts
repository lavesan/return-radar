import { describe, expect, it } from "vitest";
import {
  addDays,
  daysBetween,
  daysLeft,
  parseIsoDate,
  remainingFraction,
  returnDeadline,
  todayIso,
  urgencyOf,
} from "./deadline";

describe("deadline", () => {
  it("accepts only real calendar dates", () => {
    expect(parseIsoDate("2026-12-25")).not.toBeNull();
    expect(parseIsoDate("2026-02-31")).toBeNull();
    expect(parseIsoDate("25/12/2026")).toBeNull();
  });

  it("adds days across month and year boundaries", () => {
    expect(addDays("2026-12-25", 7)).toBe("2027-01-01");
    expect(addDays("2026-02-27", 2)).toBe("2026-03-01");
    expect(addDays("nope", 1)).toBeNull();
  });

  it("counts days between dates, negative when earlier", () => {
    expect(daysBetween("2026-12-25", "2026-12-27")).toBe(2);
    expect(daysBetween("2026-12-27", "2026-12-25")).toBe(-2);
    expect(daysBetween("2026-12-25", "bad")).toBeNull();
  });

  it("derives the return deadline from purchase date + window", () => {
    expect(returnDeadline("2026-12-20", 7)).toBe("2026-12-27");
    expect(returnDeadline("2026-12-20", null)).toBeNull();
  });

  it("computes days left (0 = last day, negative = expired)", () => {
    expect(daysLeft("2026-12-27", "2026-12-25")).toBe(2);
    expect(daysLeft("2026-12-25", "2026-12-25")).toBe(0);
    expect(daysLeft("2026-12-19", "2026-12-25")).toBe(-6);
    expect(daysLeft(null, "2026-12-25")).toBeNull();
  });

  it("classifies urgency at the boundaries", () => {
    expect(urgencyOf(null)).toBe("unknown");
    expect(urgencyOf(-1)).toBe("expired");
    expect(urgencyOf(0)).toBe("urgent");
    expect(urgencyOf(3)).toBe("urgent");
    expect(urgencyOf(4)).toBe("soon");
    expect(urgencyOf(14)).toBe("soon");
    expect(urgencyOf(15)).toBe("ok");
  });

  it("clamps the remaining fraction to 0–1", () => {
    expect(remainingFraction(15, 30)).toBe(0.5);
    expect(remainingFraction(40, 30)).toBe(1);
    expect(remainingFraction(-3, 30)).toBe(0);
    expect(remainingFraction(null, 30)).toBe(0);
    expect(remainingFraction(5, null)).toBe(0);
    expect(remainingFraction(5, 0)).toBe(0);
  });

  it("formats today as an ISO date in UTC", () => {
    expect(todayIso(new Date("2026-12-25T23:59:00Z"))).toBe("2026-12-25");
  });
});
