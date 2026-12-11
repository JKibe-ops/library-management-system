import { describe, expect, it } from "@jest/globals";
import { calculateFine } from "./fine-calculator";

describe("calculateFine", () => {
  const dueDate = new Date("2025-01-10T12:00:00.000Z");

  it("charges no fine for an on-time return", () => {
    expect(calculateFine(dueDate, dueDate, 1)).toBe(0);
  });

  it("charges for each late day", () => {
    expect(
      calculateFine(dueDate, new Date("2025-01-12T12:00:00.000Z"), 1.5),
    ).toBe(3);
  });
});
