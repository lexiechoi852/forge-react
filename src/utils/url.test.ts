import { describe, expect, it } from "vitest";

import { joinUrl } from "./url";

describe("joinUrl", () => {
  it("joins a base address and a path", () => {
    expect(joinUrl("https://api.example.com", "/workouts")).toBe(
      "https://api.example.com/workouts",
    );
  });

  it("ignores trailing slashes on the base, as when one is pasted into a setting", () => {
    expect(joinUrl("https://api.example.com/", "/workouts")).toBe(
      "https://api.example.com/workouts",
    );
    expect(joinUrl("https://api.example.com//", "/workouts/1")).toBe(
      "https://api.example.com/workouts/1",
    );
  });

  it("keeps a base path, for an API served under a prefix", () => {
    expect(joinUrl("https://example.com/api/", "/workouts")).toBe(
      "https://example.com/api/workouts",
    );
  });
});
