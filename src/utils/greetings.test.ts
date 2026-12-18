import { describe, expect, it } from "vitest";

import { getGreeting } from "./greetings";

function at(hour: number, minute = 0) {
  return new Date(2026, 11, 18, hour, minute);
}

describe("getGreeting", () => {
  it("says good morning until noon", () => {
    expect(getGreeting(at(0))).toBe("Good morning");
    expect(getGreeting(at(11, 59))).toBe("Good morning");
  });

  it("says good afternoon from noon until five", () => {
    expect(getGreeting(at(12))).toBe("Good afternoon");
    expect(getGreeting(at(16, 59))).toBe("Good afternoon");
  });

  it("says good evening from five", () => {
    expect(getGreeting(at(17))).toBe("Good evening");
    expect(getGreeting(at(23, 59))).toBe("Good evening");
  });
});
