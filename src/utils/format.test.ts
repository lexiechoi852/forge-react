import { describe, expect, it } from "vitest";

import { firstName } from "./format";

describe("firstName", () => {
  it("takes the first word of a full name", () => {
    expect(firstName("Ada Lovelace")).toBe("Ada");
  });

  it("falls back when there is no name, as when a session arrives without a user", () => {
    expect(firstName(undefined)).toBe("there");
    expect(firstName("")).toBe("there");
    expect(firstName("   ")).toBe("there");
  });
});
